import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { ITokenAccesoRespuesta } from '@funcionalidades/autenticacion/modelos/auth';
import { AutenticacionServicio } from '@funcionalidades/autenticacion/servicios/autenticacion.servicio';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { AlmacenamientoLocalServicio, TipoAlmacenamientoLocalEnum } from '@nucleo/servicios';
import {
  Observable,
  catchError,
  finalize,
  map,
  shareReplay,
  switchMap,
  tap,
  throwError,
} from 'rxjs';

const ENDPOINTS_AUTENTICACION = [
  'autenticacion/inicio-sesion',
  'autenticacion/renovar-acceso',
  'autenticacion/cerrar-sesion',
];

function esEndpointDeAutenticacion(url: string): boolean {
  const normalized = url.toLowerCase();
  return ENDPOINTS_AUTENTICACION.some((endpoint) => normalized.includes(endpoint));
}

function tokenConBearer(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true });
}

function conCredenciales(request: HttpRequest<unknown>): HttpRequest<unknown> {
  return request.clone({ withCredentials: true });
}

type InstanciaAutenticacion = InstanceType<typeof AutenticacionStore>;

let solicitudRenovacion$: Observable<string> | undefined;

export const interceptorAutenticacion: HttpInterceptorFn = (request, next) => {
  const autenticacionServicio = inject(AutenticacionServicio);
  const autenticacionStore = inject(AutenticacionStore);
  const almacenamientoServicio = inject(AlmacenamientoLocalServicio);
  const rutas = inject(Router);

  const tokenAcceso = autenticacionStore.token();
  const solicitudBase = tokenAcceso
    ? tokenConBearer(request, tokenAcceso)
    : conCredenciales(request);

  if (esEndpointDeAutenticacion(request.url)) {
    return next(solicitudBase);
  }

  return next(solicitudBase).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }
      return manejarSinAutorizacion(request, next, autenticacionServicio, autenticacionStore, almacenamientoServicio, rutas);
    }),
  );
};

function manejarSinAutorizacion(
  solicitud: HttpRequest<unknown>,
  next: HttpHandlerFn,
  autenticacionServicio: AutenticacionServicio,
  autenticacionStore: InstanciaAutenticacion,
  almacenamientoServicio: AlmacenamientoLocalServicio,
  rutas: Router,
): Observable<HttpEvent<unknown>> {
  // El refrsh tokens e envái automaticamente en la cookie
  return obtenerSolicitudRenovacion(autenticacionServicio, autenticacionStore, almacenamientoServicio, rutas).pipe(
    switchMap((tokenAcceso) => next(tokenConBearer(solicitud, tokenAcceso))),
  );
}

function obtenerSolicitudRenovacion(
  autenticacionServicio: AutenticacionServicio,
  autenticacionStore: InstanciaAutenticacion,
  almacenamientoServicio: AlmacenamientoLocalServicio,
  rutas: Router,
): Observable<string> {
  if (!solicitudRenovacion$) {
    solicitudRenovacion$ = autenticacionServicio.renovarTokenAcceso().pipe(
      tap((respeusta: ITokenAccesoRespuesta) => {
        autenticacionStore.almacenarToken(respeusta.tokenAcceso);
        almacenamientoServicio.establecer(TipoAlmacenamientoLocalEnum.TOKEN_ACCESO, respeusta.tokenAcceso);
      }),
      map((respuesta: ITokenAccesoRespuesta) => {
        if (!respuesta.tokenAcceso) {
          throw new Error('La respuesta de refresh no contiene el token de acceso');
        }
        return respuesta.tokenAcceso;
      }),
      catchError((error: unknown) => expirarSesion(autenticacionStore, rutas, error)),
      finalize(() => {
        solicitudRenovacion$ = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
  }
  return solicitudRenovacion$;
}

function expirarSesion(
  autenticacionStore: InstanciaAutenticacion,
  rutas: Router,
  error: unknown = new Error('Sesión expirada'),
): Observable<never> {
  autenticacionStore.cerrarSesion();
  void rutas.navigate(['/']);
  return throwError(() => error);
}

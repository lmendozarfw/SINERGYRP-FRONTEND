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

const AUTENCICACION_ENDPOINTS = ['auth/login', 'auth/refresh-token'];

function esEndpointDeAutenticacion(url: string): boolean {
  const normalized = url.toLowerCase();
  return AUTENCICACION_ENDPOINTS.some((endpoint) => normalized.includes(endpoint));
}

function tokenConBearer(request: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return request.clone({ setHeaders: { Authorization: `Bearer ${token}` }, withCredentials: true });
}

type InstanciaAutenticacion = InstanceType<typeof AutenticacionStore>;

let solicitudRenovacion$: Observable<string>;

export const interceptorAutenticacion: HttpInterceptorFn = (request, next) => {
  const autenticacionServicio = inject(AutenticacionServicio);
  const autenticacionStore = inject(AutenticacionStore);
  const rutas = inject(Router);

  if (esEndpointDeAutenticacion(request.url)) {
    return next(request);
  }

  const tokenAcceso = autenticacionStore.token();
  const tokeDeSolicitud = tokenAcceso ? tokenConBearer(request, tokenAcceso) : request;

  return next(tokeDeSolicitud).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) {
        return throwError(() => error);
      }
      return manejarSinAutorizacion(request, next, autenticacionServicio, autenticacionStore, rutas);
    }),
  );
};

function manejarSinAutorizacion(
  solicitud: HttpRequest<unknown>,
  next: HttpHandlerFn,
  autenticacionServicio: AutenticacionServicio,
  autenticacionStore: InstanciaAutenticacion,
  rutas: Router,
): Observable<HttpEvent<unknown>> {
  // El refrsh tokens e envái automaticamente en la cookie

  return obtenerSolicitudRenovacion(autenticacionServicio, autenticacionStore, rutas).pipe(
    switchMap((tokenAcceso) => next(tokenConBearer(solicitud, tokenAcceso))),
  );
}

function obtenerSolicitudRenovacion(
  autenticacionServicio: AutenticacionServicio,
  autenticacionStore: InstanciaAutenticacion,
  rutas: Router,
): Observable<string> {
  if (!solicitudRenovacion$) {
    solicitudRenovacion$ = autenticacionServicio.renovarTokenAcceso().pipe(
      tap((respeusta: ITokenAccesoRespuesta) => {
        autenticacionStore.almacenarToken(respeusta.tokenAcceso);
      }),
      map((respuesta: ITokenAccesoRespuesta) => {
        if (!respuesta.tokenAcceso) {
          throw new Error('La respuesta de refresh no contiene el token de acceso');
        }
        return respuesta.tokenAcceso;
      }),
      catchError((error: unknown) => expirarSesion(autenticacionStore, rutas, error)),
      finalize(() => {
        return solicitudRenovacion$;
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

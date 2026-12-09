import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ManejadorErroresServicio } from '@nucleo/servicios/manejador-errores.servicio';
import { IslaNotificacionesServicio } from '@compartido/componentes/isla-notificaciones/isla-notificaciones.servicio';
import { esEndpointDeAutenticacion } from './autenticacion.endpoints';
import { SILENCIAR_ERRORES } from './errores.contexto';

export const interceptorErrores: HttpInterceptorFn = (request, next) => {
  const manejadorErrores = inject(ManejadorErroresServicio);
  const isla = inject(IslaNotificacionesServicio);

  return next(request).pipe(
    catchError((error: unknown) => {
      const silenciado = request.context.get(SILENCIAR_ERRORES);
      const esAutenticacion = esEndpointDeAutenticacion(request.url);
      const esNoAutorizado = error instanceof HttpErrorResponse && error.status === 401;

      if (!silenciado && !esAutenticacion && !esNoAutorizado) {
        const respuesta = manejadorErrores.interpretar(error);
        const titulo = respuesta.codigo === 0 ? 'Sin conexión' : 'No se pudo completar la operación';
        const mensaje = respuesta.errores?.length
          ? `${respuesta.mensaje} ${respuesta.errores.join(' ')}`
          : respuesta.mensaje;
        isla.error(titulo, mensaje);
      }

      return throwError(() => error);
    }),
  );
};

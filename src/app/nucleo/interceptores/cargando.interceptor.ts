import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { MensajeCargaServicio } from '@compartido/componentes/mensaje-carga/mensaje-carga.servicio';
import { SILENCIAR_CARGA } from './cargando.contexto';

export const interceptorCargando: HttpInterceptorFn = (request, next) => {
  const mensajeCarga = inject(MensajeCargaServicio);

  if (request.context.get(SILENCIAR_CARGA)) {
    return next(request);
  }

  mensajeCarga.mostrar();

  return next(request).pipe(finalize(() => {
    setTimeout(() => {
      mensajeCarga.cerrar();
    }, 1000);
  }));
};

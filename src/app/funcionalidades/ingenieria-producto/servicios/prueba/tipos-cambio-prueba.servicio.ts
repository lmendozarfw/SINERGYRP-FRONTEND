import { inject, Injectable } from '@angular/core';
import { ITipoCambioPrecosto } from '../../modelos/tipo-cambio.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { TiposCambioServicio } from '../tipos-cambio.servicio';

@Injectable({ providedIn: 'root' })
export class TiposCambioServicioPrueba implements TiposCambioServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listarUltimos(): Promise<ITipoCambioPrecosto[]> {
    return this.datos.responder(this.datos.tiposCambio);
  }
}

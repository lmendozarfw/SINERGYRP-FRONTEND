import { inject, Injectable } from '@angular/core';
import { IParametroCombinacion } from '../../modelos/parametro-combinacion.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { ParametrosCombinacionServicio } from '../parametros-combinacion.servicio';

@Injectable({ providedIn: 'root' })
export class ParametrosCombinacionServicioPrueba implements ParametrosCombinacionServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IParametroCombinacion[]> {
    return this.datos.responder(this.datos.parametros);
  }

  actualizar(parametro: IParametroCombinacion): Promise<IParametroCombinacion> {
    this.datos.parametros = this.datos.parametros.map((item) => (item.id === parametro.id ? { ...parametro } : item));
    return this.datos.responder(parametro);
  }
}

import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { Injectable } from '@angular/core';
import { ParametrosCombinacionServicioPrueba } from './prueba/parametros-combinacion-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: ParametrosCombinacionServicioPrueba })
export abstract class ParametrosCombinacionServicio {
  abstract listar(): Promise<IParametroCombinacion[]>;
  abstract actualizar(parametro: IParametroCombinacion): Promise<IParametroCombinacion>;
}

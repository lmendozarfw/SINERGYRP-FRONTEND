import { Injectable } from '@angular/core';
import { ITipoCambioPrecosto } from '../modelos/tipo-cambio.interface';
import { TiposCambioServicioPrueba } from './prueba/tipos-cambio-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: TiposCambioServicioPrueba })
export abstract class TiposCambioServicio {
  abstract listarUltimos(): Promise<ITipoCambioPrecosto[]>;
}

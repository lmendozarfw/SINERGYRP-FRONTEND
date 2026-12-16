import { ICorrida } from '../modelos/corrida.interface';
import { Injectable } from '@angular/core';
import { CorridasServicioPrueba } from './prueba/corridas-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: CorridasServicioPrueba })
export abstract class CorridasServicio {
  abstract listar(): Promise<ICorrida[]>;
  abstract obtener(id: number): Promise<ICorrida>;
  abstract crear(entidad: ICorrida): Promise<ICorrida>;
  abstract actualizar(entidad: ICorrida): Promise<ICorrida>;
  abstract cambiarActivo(id: number, activo: boolean): Promise<ICorrida>;
}

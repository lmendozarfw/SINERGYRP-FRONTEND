import { IPieza } from '../modelos/pieza.interface';
import { Injectable } from '@angular/core';
import { PiezasServicioPrueba } from './prueba/piezas-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: PiezasServicioPrueba })
export abstract class PiezasServicio {
  abstract listar(): Promise<IPieza[]>;
  abstract obtener(id: number): Promise<IPieza>;
  abstract crear(entidad: IPieza): Promise<IPieza>;
  abstract actualizar(entidad: IPieza): Promise<IPieza>;
  abstract cambiarActivo(id: number, activo: boolean): Promise<IPieza>;
}

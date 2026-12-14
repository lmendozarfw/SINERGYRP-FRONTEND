import { IServicioApi } from '@nucleo/interfaces/servicio-api.interface';
import { IPieza } from '../modelos/pieza.interface';
import { Injectable } from '@angular/core';
import { PiezasServicioPrueba } from './prueba/piezas-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: PiezasServicioPrueba })
export abstract class PiezasServicio implements IServicioApi<IPieza> {
  abstract listar(): Promise<IPieza[]>;
  abstract obtener(id: number): Promise<IPieza>;
  abstract crear(entidad: IPieza): Promise<IPieza>;
  abstract actualizar(entidad: IPieza): Promise<IPieza>;
  abstract eliminar(id: number): Promise<void>;
}

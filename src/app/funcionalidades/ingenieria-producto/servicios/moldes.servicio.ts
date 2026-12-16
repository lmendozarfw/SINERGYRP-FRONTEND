import { Injectable } from '@angular/core';
import { IMolde, IModeloUso } from '../modelos/horma-molde.interface';
import { MoldesServicioPrueba } from './prueba/moldes-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: MoldesServicioPrueba })
export abstract class MoldesServicio {
  abstract listar(): Promise<IMolde[]>;
  abstract obtener(id: number): Promise<IMolde>;
  abstract crear(entidad: IMolde): Promise<IMolde>;
  abstract actualizar(entidad: IMolde): Promise<IMolde>;
  abstract cambiarActivo(id: number, activo: boolean): Promise<IMolde>;
  abstract modelosQueUsan(id: number): Promise<IModeloUso[]>;
}

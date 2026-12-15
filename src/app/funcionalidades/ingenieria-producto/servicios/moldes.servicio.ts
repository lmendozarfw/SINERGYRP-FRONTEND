import { Injectable } from '@angular/core';
import { IServicioApi } from '@nucleo/interfaces/servicio-api.interface';
import { IMolde, IModeloUso } from '../modelos/horma-molde.interface';
import { MoldesServicioPrueba } from './prueba/moldes-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: MoldesServicioPrueba })
export abstract class MoldesServicio implements IServicioApi<IMolde> {
  abstract listar(): Promise<IMolde[]>;
  abstract obtener(id: number): Promise<IMolde>;
  abstract crear(entidad: IMolde): Promise<IMolde>;
  abstract actualizar(entidad: IMolde): Promise<IMolde>;
  abstract eliminar(id: number): Promise<void>;
  abstract modelosQueUsan(id: number): Promise<IModeloUso[]>;
}

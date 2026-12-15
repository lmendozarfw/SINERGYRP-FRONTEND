import { Injectable } from '@angular/core';
import { IServicioApi } from '@nucleo/interfaces/servicio-api.interface';
import { IHorma, IModeloUso } from '../modelos/horma-molde.interface';
import { HormasServicioPrueba } from './prueba/hormas-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: HormasServicioPrueba })
export abstract class HormasServicio implements IServicioApi<IHorma> {
  abstract listar(): Promise<IHorma[]>;
  abstract obtener(id: number): Promise<IHorma>;
  abstract crear(entidad: IHorma): Promise<IHorma>;
  abstract actualizar(entidad: IHorma): Promise<IHorma>;
  abstract eliminar(id: number): Promise<void>;
  abstract modelosQueUsan(id: number): Promise<IModeloUso[]>;
}

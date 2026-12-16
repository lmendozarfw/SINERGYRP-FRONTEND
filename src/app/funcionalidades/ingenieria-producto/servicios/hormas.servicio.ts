import { Injectable } from '@angular/core';
import { IHorma, IModeloUso } from '../modelos/horma-molde.interface';
import { HormasServicioPrueba } from './prueba/hormas-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: HormasServicioPrueba })
export abstract class HormasServicio {
  abstract listar(): Promise<IHorma[]>;
  abstract obtener(id: number): Promise<IHorma>;
  abstract crear(entidad: IHorma): Promise<IHorma>;
  abstract actualizar(entidad: IHorma): Promise<IHorma>;
  abstract cambiarActivo(id: number, activo: boolean): Promise<IHorma>;
  abstract modelosQueUsan(id: number): Promise<IModeloUso[]>;
}

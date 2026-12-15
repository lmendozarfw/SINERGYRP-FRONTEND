import { Injectable } from '@angular/core';
import { IServicioApi } from '@nucleo/interfaces/servicio-api.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { DepartamentosServicioPrueba } from './prueba/departamentos-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: DepartamentosServicioPrueba })
export abstract class DepartamentosServicio implements IServicioApi<IDepartamento> {
  abstract listar(): Promise<IDepartamento[]>;
  abstract obtener(id: number): Promise<IDepartamento>;
  abstract crear(entidad: IDepartamento): Promise<IDepartamento>;
  abstract actualizar(entidad: IDepartamento): Promise<IDepartamento>;
  abstract eliminar(id: number): Promise<void>;
}

import { Injectable } from '@angular/core';
import { IDepartamento } from '../modelos/departamento.interface';
import { DepartamentosServicioPrueba } from './prueba/departamentos-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: DepartamentosServicioPrueba })
export abstract class DepartamentosServicio {
  abstract listar(): Promise<IDepartamento[]>;
  abstract obtener(id: number): Promise<IDepartamento>;
  abstract crear(entidad: IDepartamento): Promise<IDepartamento>;
  abstract actualizar(entidad: IDepartamento): Promise<IDepartamento>;
  abstract cambiarActivo(id: number, activo: boolean): Promise<IDepartamento>;
}

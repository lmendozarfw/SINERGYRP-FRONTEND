import { IServicioApi } from '@nucleo/interfaces/servicio-api.interface';
import { IFamiliaMaterial } from '../modelos/catalogo.interface';
import { IMaterial } from '../modelos/material.interface';
import { Injectable } from '@angular/core';
import { MaterialesServicioPrueba } from './prueba/materiales-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: MaterialesServicioPrueba })
export abstract class MaterialesServicio implements IServicioApi<IMaterial> {
  abstract listar(): Promise<IMaterial[]>;
  abstract obtener(id: number): Promise<IMaterial>;
  abstract crear(entidad: IMaterial): Promise<IMaterial>;
  abstract actualizar(entidad: IMaterial): Promise<IMaterial>;
  abstract eliminar(id: number): Promise<void>;
  abstract listarFamilias(): Promise<IFamiliaMaterial[]>;
}

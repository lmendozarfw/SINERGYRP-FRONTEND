import { Injectable } from '@angular/core';
import { IFamiliaMaterial } from '../modelos/catalogo.interface';
import { IMaterial } from '../modelos/material.interface';
import { MaterialesServicioPrueba } from './prueba/materiales-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: MaterialesServicioPrueba })
export abstract class MaterialesServicio {
  abstract listar(): Promise<IMaterial[]>;
  abstract obtener(id: number): Promise<IMaterial>;
  abstract listarFamilias(): Promise<IFamiliaMaterial[]>;
}

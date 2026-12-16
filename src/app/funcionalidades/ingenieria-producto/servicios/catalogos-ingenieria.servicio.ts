import { ClaveCatalogoSimple, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { Injectable } from '@angular/core';
import { CatalogosIngenieriaServicioPrueba } from './prueba/catalogos-ingenieria-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: CatalogosIngenieriaServicioPrueba })
export abstract class CatalogosIngenieriaServicio {
  abstract listar(clave: ClaveCatalogoSimple): Promise<IRegistroCatalogo[]>;
  abstract crear(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<IRegistroCatalogo>;
  abstract actualizar(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<IRegistroCatalogo>;
  abstract cambiarActivo(clave: ClaveCatalogoSimple, id: number, activo: boolean): Promise<IRegistroCatalogo>;
}

import { FieldTree } from "@angular/forms/signals";

export interface IUnidadNegocio {
    codigo: string;
    nombre: string;
    activo: boolean;
}

export const UNIDAD_NEGOCIO_VACIA: IUnidadNegocio = {
    codigo: '',
    nombre: '',
    activo: true
};

export interface IUnidadNegocioRegistro extends IUnidadNegocio {
    id: number;
    idOrganizacion: number;
}

export interface IUnidadNegocioSelector {
    id: number;
    nombre: string;
}

export interface ICrearUnidadNegocio {
    codigo: string;
    nombre: string;
}

export interface IActualizarUnidadNegocio {
    codigo: string;
    nombre: string;
    activo: boolean;
}

export interface IFilaUnidadNegocio extends IUnidadNegocioRegistro {
    formulario: FieldTree<IUnidadNegocio>;
}

export interface IFilaVistaUnidadNegocio extends IFilaUnidadNegocio {
    esNueva: boolean;
}

import { FieldTree } from "@angular/forms/signals";

export interface IEstado {
    id?: number;
    idPais: number | null;
    codigoEstado: string;
    nombre: string;
}

export const ESTADO_VACIO: IEstado = {
    idPais: null,
    codigoEstado: '',
    nombre: ''
};

export interface IEstadoRegistro extends IEstado {
    id: number;
}

export interface ICrearEstado {
    idPais: number | null;
    codigoEstado: string;
    nombre: string;
}

export interface IActualizarEstado {
    idPais: number | null;
    codigoEstado: string;
    nombre: string;
}

export interface IFilaEstado extends IEstadoRegistro {
    formulario: FieldTree<IEstado>;
}

export interface IFilaVistaEstado extends IFilaEstado {
    esNueva: boolean;
}
import { FieldTree } from "@angular/forms/signals";

export interface IMoneda {
    id?: number;
    codigo: string;
    nombre: string;
    decimales: number | null;
    activo: boolean;
}

export const MONEDA_VACIA: IMoneda = {
    codigo: '',
    nombre: '',
    decimales: null,
    activo: true
};

export interface IFilaMoneda extends IMoneda {
    id: number;
    formulario: FieldTree<IMoneda>;
}

export interface IFilaVistaMoneda extends IFilaMoneda {
    esNueva: boolean;
}

export interface ICrearMoneda {
    codigo: string;
    nombre: string;
    decimales: number;
}

export interface IActualizarMoneda {
    codigo: string;
    nombre: string;
    decimales: number;
    activo: boolean;
}
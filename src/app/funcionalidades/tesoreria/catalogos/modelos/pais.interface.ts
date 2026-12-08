import { FieldTree } from "@angular/forms/signals";

export interface IPais {
    id?: number;
    codigo: string;
    nombre: string;
}

export interface IPaisSelector {
    id: number;
    nombre: string;
}

export const PAIS_VACIO: IPais = {
    codigo: '',
    nombre: '',
};


export interface ICrearPais {
    codigo: string;
    nombre: string;
}

export interface IActualizarPais {
    codigo: string;
    nombre: string;
}

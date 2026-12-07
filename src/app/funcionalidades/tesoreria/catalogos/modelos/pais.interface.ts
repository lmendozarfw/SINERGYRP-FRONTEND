import { FieldTree } from "@angular/forms/signals";

export interface IPais {
    id?: number;
    codigo: string;
    nombre: string;
}

export const PAIS_VACIO: IPais = {
    codigo: '',
    nombre: '',
};

export interface IFilaPais {
    id: number;
    formulario: FieldTree<IPais>;
}

export interface IFilaVistaPais extends IFilaPais {
    esNueva: boolean;
}

export interface ICrearPais {
    codigo: string;
    nombre: string;
}

export interface IActualizarPais {
    codigo: string;
    nombre: string;
}
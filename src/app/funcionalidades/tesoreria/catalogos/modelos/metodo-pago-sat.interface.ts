import { FieldTree } from "@angular/forms/signals";

export interface IMetodoPagoSat {
    codigo: string;
    descripcion: string;
    activo: boolean;
}

export interface IMetodoPagoSatSelector {
    id: number;
    codigo: string;
    descripcion: string;
}

export const Metodo_PAGO_SAT_VACIO: IMetodoPagoSat = {
    codigo: '',
    descripcion: '',
    activo: true
}

export interface IFilaMetodoPagoSat extends IMetodoPagoSat {
    id: number;
    formulario: FieldTree<IMetodoPagoSat>;
}

export interface IFilaVistaMetodoPagoSat extends IFilaMetodoPagoSat {
    esNueva: boolean;
}
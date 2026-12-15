import { FieldTree } from "@angular/forms/signals";

export interface ITipoCambio {
    id: number;
    idMonedaOrigen: number;
    idMonedaDestino: number;
    monedaOrigen: string;
    monedaDestino: string;
    fecha: string;
    tipoCambio: number;
    fuente: string;
}

export interface ITipoCambioRegistro {
    idMonedaOrigen: number | null;
    idMonedaDestino: number | null;
    monedaOrigen: string;
    monedaDestino: string;
    fecha: Date | null;
    tipoCambio: number | null;
    fuente: string;
}

export interface ICrearTipoCambio {
    idMonedaOrigen: number;
    idMonedaDestino: number;
    fecha: string;
    tipoCambio: number;
}

export interface IActualizarTipoCambio {
    idMonedaOrigen: number;
    idMonedaDestino: number;
    fecha: string;
    tipoCambio: number;
}

export interface ITipoCambioSelector {
    id: number;
    monedaOrigen: string;
    monedaDestino: string;
    fecha: string;
    tipoCambio: number;
}

export const TIPO_CAMBIO_VACIO: ITipoCambioRegistro = {
    idMonedaOrigen: null,
    idMonedaDestino: null,
    monedaOrigen: '',
    monedaDestino: '',
    fecha: null,
    tipoCambio: null,
    fuente: ''
};

export interface IFilaTipoCambio {
    id: number;
    esNueva: boolean;
    formulario: FieldTree<ITipoCambioRegistro>;
}

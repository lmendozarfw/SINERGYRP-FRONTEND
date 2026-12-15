import { FieldTree } from "@angular/forms/signals";

/** Respuesta del API para un tipo de cambio (fecha DateOnly: "YYYY-MM-DD"). */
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

/** Modelo del formulario en UI (incluye nombres para mostrar en tabla sin consultas extra). */
export interface ITipoCambioRegistro {
    idMonedaOrigen: number | null;
    idMonedaDestino: number | null;
    monedaOrigen: string;
    monedaDestino: string;
    fecha: Date | null;
    tipoCambio: number | null;
    fuente: string;
}

/** Payload para crear un tipo de cambio. */
export interface ICrearTipoCambio {
    idMonedaOrigen: number;
    idMonedaDestino: number;
    fecha: string;
    tipoCambio: number;
}

/** Payload para actualizar un tipo de cambio. */
export interface IActualizarTipoCambio {
    idMonedaOrigen: number;
    idMonedaDestino: number;
    fecha: string;
    tipoCambio: number;
}

/** Opción para selector de tipos de cambio. */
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

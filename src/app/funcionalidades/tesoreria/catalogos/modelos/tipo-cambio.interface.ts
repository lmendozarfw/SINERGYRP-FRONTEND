import { FieldTree } from "@angular/forms/signals";

// representa la respuesta del servidor de esta entidad
export interface ITipoCambio {
    id?: number;
    idMonedaOrigen: number | null;
    idMonedaDestino: number | null;
    fecha: Date | null;
    tipoCambio: number;
    fuente: string;
}

export interface ITipoCambioSelector {
    id: number;
    monedaOrigen: number;
    monedaDestino: number;
    fecha: Date;
    tipoCambio: number;
}

export const TIPO_CAMBIO_VACIO: ITipoCambio = {
    idMonedaDestino: null,
    idMonedaOrigen: null,
    fecha: null,
    tipoCambio: 0,
    fuente: ''
};

export interface IFilaTipoCambio extends ITipoCambio {
    id: number;
    formulario: FieldTree<ITipoCambio>;
}

export interface IFilaVistaTipoCambio extends IFilaTipoCambio {
    esNueva: boolean;
}

export interface ICrearTipoCambio {
    idMonedaOrigen: number;
    idMonedaDestino: number;
    fecha: Date;
    tipoCambio: number;
}

export interface IActualizarTipoCambio extends ICrearTipoCambio {
    activo: boolean;
}
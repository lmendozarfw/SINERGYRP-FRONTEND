/** Respuesta del API para un emisor fiscal. */
export interface IEmisorFiscal {
    id: number;
    idOrganizacion: number;
    idUnidadNegocio: number | null;
    idRegimenFiscal: number | null;
    rfc: string;
    razonSocial: string;
    codigoPostalExpedicion: string;
    activo: boolean;
}

/** Modelo del formulario en UI. */
export interface IEmisorFiscalRegistro {
    idUnidadNegocio: number | null;
    idRegimenFiscal: number | null;
    rfc: string;
    razonSocial: string;
    codigoPostalExpedicion: string;
    activo: boolean;
}

export const EMISOR_FISCAL_VACIO: IEmisorFiscalRegistro = {
    idUnidadNegocio: null,
    idRegimenFiscal: null,
    rfc: '',
    razonSocial: '',
    codigoPostalExpedicion: '',
    activo: true
};

/** Payload para crear un emisor fiscal. */
export interface ICrearEmisorFiscal {
    idUnidadNegocio: number | null;
    idRegimenFiscal: number | null;
    rfc: string;
    razonSocial: string;
    codigoPostalExpedicion: string;
    activo: boolean;
}

/** Payload para actualizar un emisor fiscal. */
export interface IActualizarEmisorFiscal {
    idUnidadNegocio: number | null;
    idRegimenFiscal: number | null;
    rfc: string;
    razonSocial: string;
    codigoPostalExpedicion: string;
    activo: boolean;
}

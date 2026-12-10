import { TipoPersonaEnum } from "@funcionalidades/tesoreria/cxc/enums";

export interface ICliente {
  codigo: string;
  razonSocial: string;
  nombreComercial: string;
  tipoPersona: TipoPersonaEnum,
  rfc: string;
  identificadorFiscalExtranjero?: string;

  regimenFiscalId?: number;
  tipoIvaId?: number;
  cuentaContable?: string;
  usoCfdiPredeterminadoId?: number;
  formaPagoPredeterminadaId?: number;
  metodoPagoPredeterminadoId?: number;
  limiteCredito?: number;
  diasCredito?: number;
  observaciones?: string;

  activo: boolean;
  fechaEliminacion?: Date;
  fechaCreacion: Date;
  fechaActualizacion?: Date;
  creadoPorId?: number;
  actualizadoPorId?: number;
}

export interface IClienteRegistro extends ICliente {
  id: number;
  organizacionId: number;
}

export interface IClienteTabla {
  id: number;
  codigo: string;
  rfc: string;
  razonSocial: string;
  nombreComercial: string;
  tipoPersona: TipoPersonaEnum,
  limiteCredito: number;
  diasCredito: number;
}

export interface IClienteSelector {
  id: number;
  razonSocial: string;
  rfc: string;
}

export interface IClienteSeccionGeneral {
  codigo: string;
  razonSocial: string;
  nombreComercial: string;
  tipoPersona: TipoPersonaEnum | null,
  rfc: string;
  identificadorFiscalExtranjero: string;
}

export const CLIENTE_SECCION_GENERAL_VACIA: IClienteSeccionGeneral = {
  codigo: '',
  razonSocial: '',
  nombreComercial: '',
  tipoPersona: null,
  rfc: '',
  identificadorFiscalExtranjero: ''
};

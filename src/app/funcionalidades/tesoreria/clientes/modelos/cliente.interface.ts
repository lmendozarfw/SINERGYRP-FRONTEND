import { TipoPersonaEnum } from '@funcionalidades/tesoreria/cxc/enums';
import { TipoContactoEnum } from '@funcionalidades/tesoreria/enumerables';

export interface IClienteInformacionFiscal {
  regimenFiscalId: number | null;
  regimenFiscal: string | null;
  tipoIvaId: number | null;
  tipoIva: string | null;
  cuentaContable: string | null;
  usoCfdiPredeterminadoId: number | null;
  usoCfdiPredeterminado: string | null;
}

export interface IClienteInformacionCredito {
  formaPagoPredeterminadaId: number | null;
  formaPagoPredeterminada: string | null;
  metodoPagoPredeterminadoId: number | null;
  metodoPagoPredeterminado: string | null;
  limiteCredito: number | null;
  diasCredito: number | null;
  observaciones: string | null;
}

export interface IClienteDomicilio {
  id: number;
  tipoDomicilio: string;
  alias: string | null;
  nombreReceptor: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  paisId: number;
  estadoId: number;
  municipioId: number;
  telefono: string | null;
  referencias: string | null;
  esPrincipal: boolean;
}

export interface IClienteContacto {
  id: number;
  nombre: string;
  puesto: string | null;
  tipoContacto: TipoContactoEnum | null;
  telefono: string | null;
  email: string | null;
  esPrincipal: boolean;
}

export interface IClienteCuentaBancaria {
  id: number;
  banco: string;
  nombreCuenta: string | null;
  titularCuenta: string;
  numeroCuenta: string | null;
  clabe: string | null;
  monedaId: number;
  observaciones: string | null;
}

export interface ICliente {
  codigo: string;
  razonSocial: string;
  nombreComercial: string;
  tipoPersona: TipoPersonaEnum;
  rfc: string;
  identificadorFiscalExtranjero?: string | null;
  activo: boolean;
}

export interface IClienteRegistro extends ICliente {
  id: number;
  informacionFiscal: IClienteInformacionFiscal;
  informacionCredito: IClienteInformacionCredito;
  domicilios: IClienteDomicilio[];
  contactos: IClienteContacto[];
  cuentasBancarias: IClienteCuentaBancaria[];
}

export interface IClienteTabla {
  id: number;
  codigo: string;
  rfc: string;
  razonSocial: string;
  nombreComercial: string;
  tipoPersona: TipoPersonaEnum;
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
  tipoPersona: TipoPersonaEnum | null;
  rfc: string;
  identificadorFiscalExtranjero: string;
}

export const CLIENTE_SECCION_GENERAL_VACIA: IClienteSeccionGeneral = {
  codigo: '',
  razonSocial: '',
  nombreComercial: '',
  tipoPersona: null,
  rfc: '',
  identificadorFiscalExtranjero: '',
};

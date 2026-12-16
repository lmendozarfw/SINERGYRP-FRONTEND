export type EstadoCobro = 'aplicado' | 'parcial' | 'cancelado';

export interface ICobroListado {
  id: string;
  folio: string;
  idCliente: string;
  cliente: string;
  fechaCobro: Date;
  formaPago: string;
  moneda: string;
  tipoCambio: number;
  importe: number;
  importeBase: number;
  estado: EstadoCobro;
  referencia: string;
  cuentaBancaria: string;
}

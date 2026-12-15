import { IPartidaFacturaFormulario, IResumenFactura } from './factura-formulario.interface';

export type IPartidaNotaCreditoFormulario = IPartidaFacturaFormulario;
export type IResumenNotaCredito = IResumenFactura;

export interface INotaCreditoFormulario {
  idCliente: string;
  idConceptoMovimiento: string;
  idMoneda: string;
  moneda: string;
  tipoCambio: number;
  serie: string;
  folio: string;
  fechaDocumento: Date;
  fechaVencimiento: Date | null;
  observaciones: string;
  partidas: IPartidaNotaCreditoFormulario[];
}

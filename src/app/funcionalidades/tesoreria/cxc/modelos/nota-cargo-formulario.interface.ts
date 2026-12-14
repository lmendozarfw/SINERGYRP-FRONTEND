import { IPartidaFacturaFormulario, IResumenFactura } from './factura-formulario.interface';

export type IPartidaNotaCargoFormulario = IPartidaFacturaFormulario;
export type IResumenNotaCargo = IResumenFactura;

export interface INotaCargoFormulario {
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
  partidas: IPartidaNotaCargoFormulario[];
}

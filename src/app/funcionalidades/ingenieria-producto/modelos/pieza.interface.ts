import { IConAuditoria } from './auditoria.interface';

export type TipoPieza = 'pieza' | 'concepto';

export interface IPieza extends IConAuditoria {
  id?: number;
  codigo: string;
  descripcion: string;
  tipo: TipoPieza;
  idUnidadMedida: number | null;
  idDepartamento: number | null;
  consumo: number;
  rendimiento: number;
  piezaBase: boolean;
  desglose: boolean;
  aplicaTolerancia: boolean;
  llevaPorcentajePunto: boolean;
  controlaRendimiento: boolean;
  activo: boolean;
}

export const PIEZA_VACIA: IPieza = {
  codigo: '',
  descripcion: '',
  tipo: 'pieza',
  idUnidadMedida: null,
  idDepartamento: null,
  consumo: 0,
  rendimiento: 0,
  piezaBase: false,
  desglose: false,
  aplicaTolerancia: false,
  llevaPorcentajePunto: false,
  controlaRendimiento: false,
  activo: true,
};

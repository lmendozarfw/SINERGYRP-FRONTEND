import { IConAuditoria } from './auditoria.interface';

export type UtilizadoCorrida = 'modelo' | 'material';

export interface IEquivalenciaCorrida {
  id: number;
  codigo: string;
  descripcion: string;
  diferencia: number | null;
  valores: Record<string, string>;
}

export interface ICorrida extends IConAuditoria {
  id?: number;
  codigo: string;
  descripcion: string;
  utilizado: UtilizadoCorrida;
  tallaInicial: number;
  tallaFinal: number;
  intervalo: number;
  tallas: string[];
  tallaBase: string;
  porcentajeConsumo: number;
  activo: boolean;
  equivalencias: IEquivalenciaCorrida[];
}

export const CORRIDA_VACIA: ICorrida = {
  codigo: '',
  descripcion: '',
  utilizado: 'modelo',
  tallaInicial: 22,
  tallaFinal: 29,
  intervalo: 1,
  tallas: ['22', '23', '24', '25', '26', '27', '28', '29'],
  tallaBase: '25',
  porcentajeConsumo: 0,
  activo: true,
  equivalencias: [],
};

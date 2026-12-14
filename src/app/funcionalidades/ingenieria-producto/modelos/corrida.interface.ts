export type UtilizadoCorrida = 'modelo' | 'material';

export interface IEquivalenciaCorrida {
  id: number;
  codigo: string;
  descripcion: string;
  diferencia: number | null;
  valores: Record<string, string>;
}

export interface ICorrida {
  id?: number;
  codigo: string;
  descripcion: string;
  utilizado: UtilizadoCorrida;
  tallaInicial: number;
  tallaFinal: number;
  intervalo: number;
  tallaBase: number;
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
  tallaBase: 25,
  activo: true,
  equivalencias: [],
};

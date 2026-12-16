import { ITipoCambioPrecosto } from './tipo-cambio.interface';
import { IRegistroBasico } from './catalogo.interface';
import { ICorrida } from './corrida.interface';
import { IMaterial } from './material.interface';

export type EstadoPrecioPieza = 'calculado' | 'sin-material' | 'sin-precio' | 'sin-factor' | 'otra-moneda';

export interface IPiezaPrecosto {
  idPiezaModelo: number;
  codigoMaterial: string | null;
  consumo: number;
  tallaMaterial: string | null;
}

export interface IRenglonPrecosto {
  idPiezaModelo: number;
  estado: EstadoPrecioPieza;
  proveedor: string | null;
  precio: number | null;
  moneda: string | null;
  unidadCompra: string | null;
  unidadConsumo: string | null;
  factor: number | null;
  tallaMaterial: string | null;
  costoGeneral: boolean;
  tipoCambio: ITipoCambioPrecosto | null;
  costo: number | null;
}

export interface IRenglonImportePrecosto {
  idDepartamento: number;
  idCentroCosto: number;
  departamento: string;
  centroCosto: string;
  importe: number;
}

export interface IContextoPrecostoDetalle extends IContextoPrecosto {
  departamentos: Pick<IRegistroBasico, 'id' | 'descripcion'>[];
  centrosCostos: Pick<IRegistroBasico, 'id' | 'codigo' | 'descripcion'>[];
}

export interface IPrecostoCombinacion {
  renglones: IRenglonPrecosto[];
  totalMateriales: number | null;
  importes: IRenglonImportePrecosto[];
  totalImportes: number;
  total: number | null;
  moneda: string;
  tiposCambio: ITipoCambioPrecosto[];
  sinMaterial: number;
  sinPrecio: number;
  sinFactor: number;
  otraMoneda: number;
  costoGeneral: number;
}

export interface IContextoPrecosto {
  materiales: IMaterial[];
  unidades: Pick<IRegistroBasico, 'id' | 'codigo'>[];
  corridas: Pick<ICorrida, 'id' | 'tallas'>[];
  tiposCambio: ITipoCambioPrecosto[];
}

export const PRECOSTO_VACIO: IPrecostoCombinacion = {
  renglones: [],
  totalMateriales: null,
  importes: [],
  totalImportes: 0,
  total: null,
  moneda: 'MXN',
  tiposCambio: [],
  sinMaterial: 0,
  sinPrecio: 0,
  sinFactor: 0,
  otraMoneda: 0,
  costoGeneral: 0,
};

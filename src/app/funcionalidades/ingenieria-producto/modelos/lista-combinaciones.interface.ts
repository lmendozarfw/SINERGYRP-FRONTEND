import { ICombinacion } from './combinacion.interface';
import { TipoPieza, IPieza } from './pieza.interface';
import { ICorrida } from './corrida.interface';
import { IRegistroCatalogo, IRegistroBasico } from './catalogo.interface';
import { IMaterial } from './material.interface';
import { IParametroCombinacion } from './parametro-combinacion.interface';
import { ITipoCambioPrecosto } from './tipo-cambio.interface';

export type EstadoCaptura = 'completo' | 'parcial' | 'sin-capturar';

export interface IResumenCaptura {
  estado: EstadoCaptura;
  texto: string;
}

export interface IFilaCombinacion {
  clave: string;
  idModelo: number;
  codigoModelo: string;
  descripcionModelo: string;
  combinacion: ICombinacion;
  codigoConGuiones: string;
  materialBase: string;
  materiales: IResumenCaptura;
  sku: IResumenCaptura;
  bloqueoEliminar: string | null;
  editable: boolean;
}

export interface ITolerancias {
  costo: number;
  compra: number;
  programacion: number;
}

export interface IRenglonListaMateriales {
  idPiezaModelo: number;
  tipo: TipoPieza;
  pieza: string;
  departamento: string;
  unidad: string;
  material: string | null;
  codigoMaterial: string | null;
  texto: string | null;
  consumo: number | null;
  rendimiento: number | null;
  tolerancias: ITolerancias | null;
  modificable: boolean | null;
  llevaPorcentajePunto: boolean | null;
}

export interface IColumnaConsumoTalla {
  idPiezaModelo: number;
  pieza: string;
  llevaPorcentajePunto: boolean;
}

export interface IFilaConsumoTalla {
  talla: string;
  esBase: boolean;
  seProcesa: boolean;
  consumos: number[];
}

export interface IConsumoPorTalla {
  tallaBase: string;
  columnas: IColumnaConsumoTalla[];
  filas: IFilaConsumoTalla[];
}

export interface IContextoListaCombinaciones {
  piezas: IPieza[];
  materiales: IMaterial[];
  corridas: ICorrida[];
  departamentos: IRegistroBasico[];
  unidades: IRegistroCatalogo[];
  parametros: IParametroCombinacion[];
  centrosCostos: IRegistroCatalogo[];
  fracciones: IRegistroCatalogo[];
  tiposCambio: ITipoCambioPrecosto[];
}

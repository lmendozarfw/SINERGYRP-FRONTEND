import { ConceptoCombinacion } from './parametro-combinacion.interface';

export type EstadoCombinacion = 'borrador' | 'liberada' | 'obsoleta';

export type IValoresCombinacion = Record<Exclude<ConceptoCombinacion, 'accesorios'>, string | null> & {
  accesorios: string[];
};

export interface IDetallePiezaCombinacion {
  idPiezaModelo: number;
  codigoMaterial: string | null;
  toleranciaCosto: number;
  toleranciaCompra: number;
  toleranciaProgramacion: number;
  modificable: boolean;
  llevaPorcentajePunto: boolean;
}

export interface IConceptoCombinacion {
  idPieza: number;
  texto: string;
}

export interface IAsignacionTamano {
  idPiezaModelo: number;
  tallas: Record<string, number | null>;
}

export interface IDetalleCombinacion {
  materialesGenerales: Record<string, string | null>;
  piezas: IDetallePiezaCombinacion[];
  conceptos: IConceptoCombinacion[];
  tamanos: IAsignacionTamano[];
  porcentajes: Record<string, number>;
}

export interface IVersionCombinacion {
  numero: number;
  estado: Exclude<EstadoCombinacion, 'borrador'>;
  fechaLiberacion: Date;
  usuario: string;
  cambios: string[];
  motivo?: string | null;
  detalle?: IDetalleCombinacion | null;
}

export interface ICombinacion {
  id: number;
  codigo: string;
  valores: IValoresCombinacion;
  estado: EstadoCombinacion;
  version: number;
  fechaVigencia: Date | null;
  detalle: IDetalleCombinacion;
  sku: Record<string, string>;
  versiones: IVersionCombinacion[];
  detalleLiberado: IDetalleCombinacion | null;
}

export const VALORES_COMBINACION_VACIOS: IValoresCombinacion = {
  generacion: null,
  color: null,
  casco: null,
  accesorios: [],
  marca: null,
  clasificacion: null,
  material: null,
};

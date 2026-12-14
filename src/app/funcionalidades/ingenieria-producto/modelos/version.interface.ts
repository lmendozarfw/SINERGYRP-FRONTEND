export type TipoVersion = 'modelo' | 'combinacion';

export type SeveridadVersion = 'secondary' | 'warn' | 'success' | 'contrast';

export type MovimientoCambio = 'agrego' | 'quito' | null;

export interface IEtiquetaVersion {
  texto: string;
  severidad: SeveridadVersion;
}

export interface ICambioVersion {
  elemento: string;
  dato: string;
  anterior: string;
  nuevo: string;
  movimiento: MovimientoCambio;
}

export interface IFilaVersion {
  clave: string;
  tipo: TipoVersion;
  idModelo: number;
  codigoModelo: string;
  descripcionModelo: string;
  idCombinacion: number | null;
  codigoCombinacion: string | null;
  numero: number;
  fecha: Date;
  usuario: string;
  cambios: string[];
  motivo: string | null;
  vigente: boolean;
  tieneDetalle: boolean;
  estadoVersion: IEtiquetaVersion | null;
  estadoActual: IEtiquetaVersion;
}

export interface IComparacionVersion {
  nombre: string;
  referencia: string;
  registro: string;
  cambios: ICambioVersion[];
}

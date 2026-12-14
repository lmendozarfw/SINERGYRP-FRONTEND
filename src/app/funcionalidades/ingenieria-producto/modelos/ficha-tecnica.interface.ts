import { EstadoCombinacion, IVersionCombinacion } from './combinacion.interface';
import { IConsumoPorTalla, IRenglonListaMateriales } from './lista-combinaciones.interface';

export interface ICabeceraFichaTecnica {
  codigoConGuiones: string;
  codigoModelo: string;
  descripcionModelo: string;
  versionModelo: number | null;
  materialBase: string;
  estado: EstadoCombinacion;
  versionLiberada: number | null;
  fechaVigencia: Date | null;
  corrida: string;
  tallaBase: string;
  tallasProcesadas: string[];
}

export interface IRenglonPrecosto {
  idPiezaModelo: number;
  precio: number | null;
  costo: number | null;
}

export interface IPrecostoCombinacion {
  renglones: IRenglonPrecosto[];
  total: number | null;
}

export interface IFichaTecnica {
  cabecera: ICabeceraFichaTecnica;
  materiales: IRenglonListaMateriales[];
  precosto: IPrecostoCombinacion;
  consumo: IConsumoPorTalla;
  versiones: IVersionCombinacion[];
}

export interface IPdfFichaTecnica {
  archivo: Blob;
  nombre: string;
}

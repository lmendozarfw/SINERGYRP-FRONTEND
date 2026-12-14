import { EstadoCombinacion, IVersionCombinacion } from './combinacion.interface';
import { IConsumoPorTalla, IRenglonListaMateriales } from './lista-combinaciones.interface';
import { IPrecostoCombinacion } from './precosto.interface';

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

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
  fraccionArancelaria: string | null;
  leyendaFacturacion: string | null;
  leyendaAdicional: string | null;
  unidadAduana: number | null;
  pesoCaja: number | null;
  equivalencia: IEquivalenciaFichaTecnica | null;
}

export interface IEquivalenciaFichaTecnica {
  sistema: string;
  valores: { talla: string; valor: string | null }[];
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

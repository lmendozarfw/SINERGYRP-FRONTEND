export type CampoFiltroModelo =
  | 'marca'
  | 'linea'
  | 'genero'
  | 'horma'
  | 'corrida'
  | 'construccion'
  | 'recio'
  | 'version'
  | 'fecha-alta'
  | 'color'
  | 'material'
  | 'suaje'
  | 'pieza';

export interface IFiltroModelo {
  campo: CampoFiltroModelo;
  valor: string;
}

export interface ICampoFiltroDisponible {
  campo: CampoFiltroModelo;
  etiqueta: string;
  valores: string[];
}

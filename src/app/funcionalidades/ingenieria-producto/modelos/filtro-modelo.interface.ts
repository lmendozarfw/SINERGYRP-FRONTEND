export type CampoFiltroModelo =
  | 'marca'
  | 'linea'
  | 'coleccion'
  | 'genero'
  | 'horma'
  | 'corrida'
  | 'construccion'
  | 'recio'
  | 'version'
  | 'anio-alta'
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

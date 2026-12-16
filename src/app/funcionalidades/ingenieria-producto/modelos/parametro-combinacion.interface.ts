export type ConceptoCombinacion =
  | 'generacion'
  | 'color'
  | 'casco'
  | 'accesorios'
  | 'marca'
  | 'clasificacion'
  | 'material';

export interface IParametroCombinacion {
  id: number;
  numero: number;
  concepto: ConceptoCombinacion;
  usar: boolean;
  valorFijo: string | null;
}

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
  concepto: ConceptoCombinacion;
  usar: boolean;
  valorFijo: string | null;
}

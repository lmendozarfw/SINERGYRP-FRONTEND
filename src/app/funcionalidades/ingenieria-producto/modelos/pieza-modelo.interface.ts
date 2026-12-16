export interface IPiezaModelo {
  id: number;
  idPieza: number;
  idUnidadMedida: number | null;
  idDepartamento: number | null;
  idCorrida: number | null;
  idSuaje: number | null;
  desglose: boolean;
  consumo: number;
  rendimiento: number;
  porcentajePunto: number | null;
  consumosPunto: Record<number, number>;
}

export interface IConsumoTallaPieza {
  punto: number;
  talla: string;
  esBase: boolean;
  calculado: number;
  consumo: number;
  manual: boolean;
}

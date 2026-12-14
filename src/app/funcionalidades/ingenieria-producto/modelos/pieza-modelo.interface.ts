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
}

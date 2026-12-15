export interface IFotoArchivo {
  id: number;
  ruta: string;
  principal: boolean;
}

export type INuevaFoto = Omit<IFotoArchivo, 'id'>;

export interface IArchivoFotoNueva {
  archivo: File;
  principal: boolean;
}

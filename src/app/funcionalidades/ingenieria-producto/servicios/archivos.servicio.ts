import { Injectable } from '@angular/core';
import { ArchivosServicioPrueba } from './prueba/archivos-prueba.servicio';

export type CarpetaArchivo = 'fotos-modelos' | 'fotos-combinaciones' | 'videos-modelos';

@Injectable({ providedIn: 'root', useClass: ArchivosServicioPrueba })
export abstract class ArchivosServicio {
  abstract subir(archivo: File, carpeta: CarpetaArchivo): Promise<string>;
}

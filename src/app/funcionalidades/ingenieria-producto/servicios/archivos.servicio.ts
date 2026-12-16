import { Injectable } from '@angular/core';
import { ArchivosServicioPrueba } from './prueba/archivos-prueba.servicio';
import { CarpetaArchivo } from '../modelos/foto-archivo.interface';

@Injectable({ providedIn: 'root', useClass: ArchivosServicioPrueba })
export abstract class ArchivosServicio {
  abstract subir(archivo: File, carpeta: CarpetaArchivo): Promise<string>;
}

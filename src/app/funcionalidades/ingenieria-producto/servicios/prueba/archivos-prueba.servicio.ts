import { inject, Injectable } from '@angular/core';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { ArchivosServicio, CarpetaArchivo } from '../archivos.servicio';

@Injectable({ providedIn: 'root' })
export class ArchivosServicioPrueba implements ArchivosServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  subir(archivo: File, _carpeta: CarpetaArchivo): Promise<string> {
    return this.datos.responder(URL.createObjectURL(archivo));
  }
}

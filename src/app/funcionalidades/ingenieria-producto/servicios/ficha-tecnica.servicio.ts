import { Injectable } from '@angular/core';
import { FichaTecnicaServicioPrueba } from './prueba/ficha-tecnica-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: FichaTecnicaServicioPrueba })
export abstract class FichaTecnicaServicio {
  abstract generarPdf(idModelo: number, idCombinacion: number, incluirPrecosto: boolean): Promise<Blob>;
}

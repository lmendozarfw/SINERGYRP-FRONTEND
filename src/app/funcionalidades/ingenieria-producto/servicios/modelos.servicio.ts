import { ICombinacion, IVersionCombinacion } from '../modelos/combinacion.interface';
import { IDatosAltaModelo, IModelo, IVersionModelo } from '../modelos/modelo.interface';
import { INuevaFoto } from '../modelos/foto-archivo.interface';
import { IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { Injectable } from '@angular/core';
import { ModelosServicioPrueba } from './prueba/modelos-prueba.servicio';

@Injectable({ providedIn: 'root', useClass: ModelosServicioPrueba })
export abstract class ModelosServicio {
  abstract listar(): Promise<IModelo[]>;
  abstract obtener(id: number): Promise<IModelo>;
  abstract crear(datos: IDatosAltaModelo): Promise<IModelo>;
  abstract guardarCorrida(idModelo: number, idCorrida: number, puntosProcesados: number[]): Promise<IModelo>;
  abstract agregarFotos(idModelo: number, fotos: INuevaFoto[]): Promise<IModelo>;
  abstract quitarFoto(idModelo: number, idFoto: number): Promise<IModelo>;
  abstract marcarFotoPrincipal(idModelo: number, idFoto: number): Promise<IModelo>;
  abstract guardarVideo(idModelo: number, rutaVideo: string | null): Promise<IModelo>;
  abstract guardarPiezas(idModelo: number, piezas: IPiezaModelo[]): Promise<IModelo>;
  abstract guardarCombinacion(idModelo: number, combinacion: ICombinacion): Promise<IModelo>;
  abstract agregarFotosCombinacion(idModelo: number, idCombinacion: number, fotos: INuevaFoto[]): Promise<IModelo>;
  abstract quitarFotoCombinacion(idModelo: number, idCombinacion: number, idFoto: number): Promise<IModelo>;
  abstract marcarFotoPrincipalCombinacion(idModelo: number, idCombinacion: number, idFoto: number): Promise<IModelo>;
  abstract eliminarCombinacion(idModelo: number, idCombinacion: number): Promise<IModelo>;
  abstract enviarARevision(idModelo: number): Promise<IModelo>;
  abstract autorizar(idModelo: number, version: IVersionModelo | null): Promise<IModelo>;
  abstract rechazar(idModelo: number, motivo: string): Promise<IModelo>;
  abstract nuevaVersion(idModelo: number): Promise<IModelo>;
  abstract liberarCombinacion(idModelo: number, idCombinacion: number, version: IVersionCombinacion): Promise<IModelo>;
  abstract marcarCombinacionObsoleta(idModelo: number, idCombinacion: number, motivo: string | null): Promise<IModelo>;
  abstract hacerVigenteModelo(idModelo: number, numero: number, motivo: string): Promise<IModelo>;
  abstract hacerVigenteCombinacion(idModelo: number, idCombinacion: number, numero: number, motivo: string): Promise<IModelo>;
  abstract pasarCombinacionABorrador(idModelo: number, idCombinacion: number): Promise<IModelo>;
}

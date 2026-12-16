import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { cambiosModelo } from '../utilidades/version-modelo.utilidades';
import { IPeticionAutorizarModelo, IPrevisualizacionAutorizacion } from '../modelos/casos-uso.interface';
import { CAMBIO_PRIMERA_AUTORIZACION, CAMBIO_SIN_FOTO } from '../constantes/ingenieria-producto.constantes';
import { IContextoCambiosModelo } from '../modelos/version.interface';

@Injectable({ providedIn: 'root' })
export class AutorizarModeloCasoUso implements Comando<IPeticionAutorizarModelo, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(peticion: IPeticionAutorizarModelo): Promise<IModelo> {
    const { modelo, tienePermiso, usuario, motivo } = peticion;
    if (!tienePermiso) {
      throw new ErrorReglaIngenieria('No tienes permiso para autorizar modelos.');
    }
    if (modelo.estadoRevision !== 'en-revision') {
      throw new ErrorReglaIngenieria('Solo se autoriza un modelo que está en revisión.');
    }
    const previa = AutorizarModeloCasoUso.previsualizar(modelo, peticion.contexto);
    if (previa.sinCambios) {
      return this.modelosServicio.autorizar(modelo.id, null);
    }
    return this.modelosServicio.autorizar(modelo.id, {
      numero: previa.version,
      fecha: new Date(),
      usuario,
      cambios: previa.cambios,
      motivo: motivo?.trim() || null,
    });
  }

  static previsualizar(modelo: IModelo, contexto: IContextoCambiosModelo): IPrevisualizacionAutorizacion {
    const anterior = modelo.versionAutorizada;
    if (anterior === null) {
      return { version: 1, versionAnterior: null, cambios: [CAMBIO_PRIMERA_AUTORIZACION], primera: true, sinCambios: false };
    }
    if (!modelo.fotoAutorizada) {
      return { version: anterior + 1, versionAnterior: anterior, cambios: [CAMBIO_SIN_FOTO], primera: false, sinCambios: false };
    }
    const cambios = cambiosModelo(modelo.fotoAutorizada, modelo, contexto);
    return {
      version: cambios.length ? anterior + 1 : anterior,
      versionAnterior: anterior,
      cambios,
      primera: false,
      sinCambios: !cambios.length,
    };
  }
}

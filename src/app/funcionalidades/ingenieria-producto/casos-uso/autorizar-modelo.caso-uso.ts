import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';

export interface IPeticionAutorizarModelo {
  modelo: IModelo;
  tienePermiso: boolean;
  usuario: string;
}

@Injectable({ providedIn: 'root' })
export class AutorizarModeloCasoUso implements Comando<IPeticionAutorizarModelo, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar({ modelo, tienePermiso, usuario }: IPeticionAutorizarModelo): Promise<IModelo> {
    if (!tienePermiso) {
      throw new ErrorReglaIngenieria('No tienes permiso para autorizar modelos.');
    }
    if (modelo.estadoRevision !== 'en-revision') {
      throw new ErrorReglaIngenieria('Solo se autoriza un modelo que está en revisión.');
    }
    const numero = AutorizarModeloCasoUso.siguienteVersion(modelo);
    return this.modelosServicio.autorizar(modelo.id, {
      numero,
      fecha: new Date(),
      usuario,
      cambios: [numero === 1 ? 'Primera autorización' : 'Cambios de la nueva versión'],
    });
  }

  static siguienteVersion(modelo: IModelo): number {
    return (modelo.versionAutorizada ?? 0) + 1;
  }
}

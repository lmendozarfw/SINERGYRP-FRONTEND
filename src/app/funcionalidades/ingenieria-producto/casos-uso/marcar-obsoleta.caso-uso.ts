import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';

export interface IPeticionMarcarObsoleta {
  modelo: IModelo;
  idCombinacion: number;
  tienePermiso: boolean;
  motivo?: string | null;
}

@Injectable({ providedIn: 'root' })
export class MarcarObsoletaCasoUso implements Comando<IPeticionMarcarObsoleta, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(peticion: IPeticionMarcarObsoleta): Promise<IModelo> {
    const bloqueo = MarcarObsoletaCasoUso.bloqueo(peticion);
    if (bloqueo) {
      throw new ErrorReglaIngenieria(bloqueo);
    }
    return this.modelosServicio.marcarCombinacionObsoleta(peticion.modelo.id, peticion.idCombinacion, peticion.motivo?.trim() || null);
  }

  static bloqueo({ modelo, idCombinacion, tienePermiso }: Omit<IPeticionMarcarObsoleta, 'motivo'>): string | null {
    if (!tienePermiso) {
      return 'No tienes permiso para marcar combinaciones como obsoletas.';
    }
    if (modelo.estadoRevision !== 'autorizado') {
      return 'Para marcar una combinación como obsoleta, el modelo debe estar autorizado.';
    }
    const combinacion = modelo.combinaciones.find((item) => item.id === idCombinacion);
    if (!combinacion) {
      return 'La combinación ya no existe.';
    }
    if (combinacion.estado === 'obsoleta') {
      return 'La combinación ya está obsoleta.';
    }
    if (!combinacion.versiones.length) {
      return 'La combinación nunca se ha liberado: si ya no se usará, elimínala en el paso 4 con el modelo en edición.';
    }
    return null;
  }
}

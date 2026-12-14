import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ETIQUETAS_ESTADO_COMBINACION } from '../constantes/ingenieria-producto.constantes';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';

export interface IPeticionEliminarCombinacion {
  modelo: IModelo;
  idCombinacion: number;
}

@Injectable({ providedIn: 'root' })
export class EliminarCombinacionCasoUso implements Comando<IPeticionEliminarCombinacion, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(peticion: IPeticionEliminarCombinacion): Promise<IModelo> {
    const bloqueo = EliminarCombinacionCasoUso.bloqueo(peticion);
    if (bloqueo) {
      throw new ErrorReglaIngenieria(bloqueo);
    }
    return this.modelosServicio.eliminarCombinacion(peticion.modelo.id, peticion.idCombinacion);
  }

  static bloqueo({ modelo, idCombinacion }: IPeticionEliminarCombinacion): string | null {
    if (modelo.estadoRevision !== 'en-edicion') {
      return 'El modelo está ' + (modelo.estadoRevision === 'autorizado' ? 'autorizado' : 'en revisión') + ': no se puede cambiar.';
    }
    const combinacion = modelo.combinaciones.find((item) => item.id === idCombinacion);
    if (!combinacion) {
      return 'La combinación ya no existe.';
    }
    if (combinacion.estado !== 'borrador') {
      return 'La combinación está ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado].toLowerCase() + ': solo se eliminan combinaciones en borrador, porque una liberada u obsoleta conserva su versión e historial.';
    }
    return null;
  }
}

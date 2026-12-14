import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';

@Injectable({ providedIn: 'root' })
export class EnviarModeloRevisionCasoUso implements Comando<IModelo, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(modelo: IModelo): Promise<IModelo> {
    if (modelo.estadoRevision !== 'en-edicion') {
      throw new ErrorReglaIngenieria('Solo un modelo en edición se puede enviar a revisión.');
    }
    const faltantes = EnviarModeloRevisionCasoUso.faltantes(modelo);
    if (faltantes.length) {
      throw new ErrorReglaIngenieria('Antes de enviar a revisión falta: ' + faltantes.join(', ') + '.', faltantes);
    }
    return this.modelosServicio.enviarARevision(modelo.id);
  }

  static faltantes(modelo: IModelo): string[] {
    const faltantes: string[] = [];
    if (!modelo.idCorrida) {
      faltantes.push('la corrida del modelo');
    } else if (!modelo.tallasProcesadas.length) {
      faltantes.push('al menos una talla a procesar');
    }
    if (!modelo.piezas.length) {
      faltantes.push('al menos una pieza');
    }
    if (!modelo.combinaciones.length) {
      faltantes.push('al menos una combinación');
    }
    return faltantes;
  }
}

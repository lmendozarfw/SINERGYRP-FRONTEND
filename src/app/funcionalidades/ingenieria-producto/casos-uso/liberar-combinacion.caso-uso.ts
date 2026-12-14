import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { ICombinacion } from '../modelos/combinacion.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IPieza } from '../modelos/pieza.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { cambiosDetalle, materialesCompletos, piezasSinMaterial } from '../utilidades/combinacion.utilidades';

export interface IPeticionLiberarCombinacion {
  modelo: IModelo;
  idCombinacion: number;
  catalogoPiezas: IPieza[];
  tienePermiso: boolean;
  usuario: string;
}

export interface IPrevisualizacionLiberacion {
  combinacion: ICombinacion;
  version: number;
  cambios: string[];
  sinCambios: boolean;
}

@Injectable({ providedIn: 'root' })
export class LiberarCombinacionCasoUso implements Comando<IPeticionLiberarCombinacion, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(peticion: IPeticionLiberarCombinacion): Promise<IModelo> {
    const { version, cambios } = LiberarCombinacionCasoUso.previsualizar(peticion);
    return this.modelosServicio.liberarCombinacion(peticion.modelo.id, peticion.idCombinacion, {
      numero: version,
      estado: 'liberada',
      fechaLiberacion: new Date(),
      usuario: peticion.usuario,
      cambios,
    });
  }

  static previsualizar({ modelo, idCombinacion, catalogoPiezas, tienePermiso }: IPeticionLiberarCombinacion): IPrevisualizacionLiberacion {
    if (!tienePermiso) {
      throw new ErrorReglaIngenieria('No tienes permiso para liberar combinaciones.');
    }
    if (modelo.estadoRevision !== 'autorizado') {
      throw new ErrorReglaIngenieria('Para liberar, primero autoriza el modelo: envíalo a revisión y luego autorízalo.');
    }
    const combinacion = modelo.combinaciones.find((item) => item.id === idCombinacion);
    if (!combinacion) {
      throw new ErrorReglaIngenieria('La combinación ya no existe.');
    }
    if (combinacion.estado !== 'borrador') {
      throw new ErrorReglaIngenieria('La combinación ya está liberada.');
    }
    if (!materialesCompletos(combinacion, modelo.piezas, catalogoPiezas)) {
      const faltan = piezasSinMaterial(combinacion, modelo.piezas, catalogoPiezas).length;
      throw new ErrorReglaIngenieria('A la combinación le faltan materiales en ' + faltan + (faltan === 1 ? ' pieza.' : ' piezas.'));
    }
    const nombres = new Map(catalogoPiezas.map((pieza) => [pieza.id, pieza.descripcion]));
    const nombrePieza = (idPiezaModelo: number) => {
      const piezaModelo = modelo.piezas.find((pieza) => pieza.id === idPiezaModelo);
      return nombres.get(piezaModelo?.idPieza ?? 0) ?? 'Pieza ' + idPiezaModelo;
    };
    const cambios = cambiosDetalle(combinacion.detalleLiberado, combinacion.detalle, nombrePieza);
    const yaLiberada = combinacion.detalleLiberado !== null;
    const version = yaLiberada && cambios.length ? combinacion.version + 1 : combinacion.version;
    return { combinacion, version, cambios, sinCambios: yaLiberada && !cambios.length };
  }
}

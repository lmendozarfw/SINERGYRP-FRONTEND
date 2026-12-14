import { inject, Injectable } from '@angular/core';
import { Comando } from '@nucleo/interfaces/comando.interface';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IModelo } from '../modelos/modelo.interface';
import { TipoVersion } from '../modelos/version.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { cambiosDetalle, materialesCompletos } from '../utilidades/combinacion.utilidades';
import { cambiosModelo, fotoModelo, IContextoCambiosModelo } from '../utilidades/version-modelo.utilidades';
import { nombrePiezaModelo } from '../utilidades/versiones.utilidades';

export interface IPeticionHacerVigente {
  modelo: IModelo;
  tipo: TipoVersion;
  idCombinacion: number | null;
  numero: number;
  puedeAutorizar: boolean;
  puedeLiberar: boolean;
  contexto: IContextoCambiosModelo;
  motivo?: string;
}

export interface IPrevisualizacionVigencia {
  nombre: string;
  numero: number;
  vigenteActual: number | null;
  cambios: string[];
  avisos: string[];
}

@Injectable({ providedIn: 'root' })
export class HacerVigenteVersionCasoUso implements Comando<IPeticionHacerVigente, IModelo> {
  private readonly modelosServicio = inject(ModelosServicio);

  async ejecutar(peticion: IPeticionHacerVigente): Promise<IModelo> {
    HacerVigenteVersionCasoUso.previsualizar(peticion);
    const motivo = peticion.motivo?.trim();
    if (!motivo) {
      throw new ErrorReglaIngenieria('Escribe el motivo del cambio de versión vigente.');
    }
    return peticion.tipo === 'modelo'
      ? this.modelosServicio.hacerVigenteModelo(peticion.modelo.id, peticion.numero, motivo)
      : this.modelosServicio.hacerVigenteCombinacion(peticion.modelo.id, peticion.idCombinacion!, peticion.numero, motivo);
  }

  static previsualizar(peticion: IPeticionHacerVigente): IPrevisualizacionVigencia {
    return peticion.tipo === 'modelo' ? HacerVigenteVersionCasoUso.deModelo(peticion) : HacerVigenteVersionCasoUso.deCombinacion(peticion);
  }

  private static deModelo({ modelo, numero, puedeAutorizar, contexto }: IPeticionHacerVigente): IPrevisualizacionVigencia {
    if (!puedeAutorizar) {
      throw new ErrorReglaIngenieria('No tienes permiso para cambiar la versión vigente del modelo.');
    }
    if (modelo.estadoRevision !== 'autorizado') {
      throw new ErrorReglaIngenieria('El modelo tiene una versión en curso (' + (modelo.estadoRevision === 'en-revision' ? 'en revisión' : 'en edición') + '): termínala antes de cambiar la vigente.');
    }
    const version = modelo.versiones.find((item) => item.numero === numero);
    if (!version) {
      throw new ErrorReglaIngenieria('La versión V' + numero + ' ya no existe.');
    }
    if (modelo.versionAutorizada === numero) {
      throw new ErrorReglaIngenieria('La V' + numero + ' ya es la versión vigente.');
    }
    if (!version.foto) {
      throw new ErrorReglaIngenieria('La V' + numero + ' no tiene foto guardada: no se puede volver a ella.');
    }
    const objetivo: IModelo = { ...modelo, idCorrida: version.foto.idCorrida, tallasProcesadas: version.foto.tallasProcesadas, piezas: version.foto.piezas };
    const enFoto = new Set(version.foto.combinaciones.map((item) => item.id));
    const actuales = new Set(modelo.combinaciones.map((item) => item.id));
    const nuevas = modelo.combinaciones.filter((item) => !enFoto.has(item.id)).map((item) => item.codigo);
    const eliminadas = version.foto.combinaciones.filter((item) => !actuales.has(item.id)).map((item) => item.codigo);
    const avisos = ['La ficha vuelve a la corrida, tallas a procesar y piezas de la V' + numero + '. Las combinaciones no cambian: revisa sus versiones.'];
    if (nuevas.length) {
      avisos.push('Combinaciones que no existían en la V' + numero + ' y se conservan: ' + nuevas.join(', ') + '.');
    }
    if (eliminadas.length) {
      avisos.push('Combinaciones de la V' + numero + ' que ya se eliminaron y no se recuperan: ' + eliminadas.join(', ') + '.');
    }
    return {
      nombre: 'modelo ' + modelo.codigo,
      numero,
      vigenteActual: modelo.versionAutorizada,
      cambios: cambiosModelo(fotoModelo(modelo), objetivo, contexto),
      avisos,
    };
  }

  private static deCombinacion({ modelo, idCombinacion, numero, puedeLiberar, contexto }: IPeticionHacerVigente): IPrevisualizacionVigencia {
    if (!puedeLiberar) {
      throw new ErrorReglaIngenieria('No tienes permiso para cambiar la versión vigente de combinaciones.');
    }
    if (modelo.estadoRevision !== 'autorizado') {
      throw new ErrorReglaIngenieria('Para cambiar la versión vigente de una combinación, el modelo debe estar autorizado.');
    }
    const combinacion = modelo.combinaciones.find((item) => item.id === idCombinacion);
    if (!combinacion) {
      throw new ErrorReglaIngenieria('La combinación ya no existe.');
    }
    const version = combinacion.versiones.find((item) => item.numero === numero);
    if (!version) {
      throw new ErrorReglaIngenieria('La versión V' + numero + ' ya no existe.');
    }
    if (combinacion.version === numero && combinacion.estado !== 'obsoleta') {
      throw new ErrorReglaIngenieria('La V' + numero + ' ya es la versión vigente.');
    }
    if (!version.detalle) {
      throw new ErrorReglaIngenieria('La V' + numero + ' no tiene su detalle guardado: no se puede volver a ella.');
    }
    const ids = new Set(modelo.piezas.map((pieza) => pieza.id));
    const fuera = version.detalle.piezas.filter((pieza) => !ids.has(pieza.idPiezaModelo)).length;
    if (fuera || !materialesCompletos({ ...combinacion, detalle: version.detalle }, modelo.piezas, contexto.piezas)) {
      throw new ErrorReglaIngenieria('La V' + numero + ' no coincide con las piezas actuales del modelo. Haz vigente la versión del modelo que le corresponde o libera una versión nueva.');
    }
    const avisos: string[] = [];
    if (combinacion.estado === 'obsoleta') {
      avisos.push('La combinación está obsoleta: vuelve a quedar liberada con la V' + numero + '.');
    }
    if (combinacion.estado === 'borrador' && combinacion.detalleLiberado
      && cambiosDetalle(combinacion.detalleLiberado, combinacion.detalle, () => '').length) {
      avisos.push('Los cambios en borrador sin liberar se pierden.');
    }
    return {
      nombre: 'combinación ' + combinacion.codigo,
      numero,
      vigenteActual: combinacion.estado === 'obsoleta' ? null : combinacion.version,
      cambios: cambiosDetalle(combinacion.detalle, version.detalle, nombrePiezaModelo(modelo, contexto.piezas)),
      avisos,
    };
  }
}

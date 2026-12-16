import { inject, Injectable } from '@angular/core';
import { ICombinacion, IVersionCombinacion } from '../../modelos/combinacion.interface';
import { IDatosAltaModelo, IModelo, IVersionModelo, TipoEventoModelo } from '../../modelos/modelo.interface';
import { IAuditoria } from '../../modelos/auditoria.interface';
import { IPiezaModelo } from '../../modelos/pieza-modelo.interface';
import { INuevaFoto } from '../../modelos/foto-archivo.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import { agregarFotos, marcarFotoPrincipal, quitarFoto } from '../../utilidades/fotos.utilidades';
import { fotoModelo } from '../../utilidades/version-modelo.utilidades';
import type { ModelosServicio } from '../modelos.servicio';

@Injectable({ providedIn: 'root' })
export class ModelosServicioPrueba implements ModelosServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IModelo[]> {
    return this.datos.responder(this.datos.modelos);
  }

  obtener(id: number): Promise<IModelo> {
    const modelo = this.datos.modelos.find((item) => item.id === id);
    return modelo ? this.datos.responder(modelo) : this.datos.rechazar('El modelo ya no existe.');
  }

  crear(datos: IDatosAltaModelo): Promise<IModelo> {
    if (this.datos.modelos.some((item) => item.codigo.toUpperCase() === datos.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe un modelo con el código ' + datos.codigo + '.');
    }
    const { fotos, ...generales } = datos;
    const modelo: IModelo = this.datos.alta<Omit<IModelo, keyof IAuditoria>>({
      ...generales,
      fotos: agregarFotos([], fotos, this.siguienteIdFoto()),
      rutaFichaTecnica: null,
      rutaVideo: null,
      id: this.datos.siguienteId(this.datos.modelos) + 100,
      origen: 'ingenieria',
      claveSat: '',
      idCorrida: null,
      puntosProcesados: [],
      piezas: [],
      combinaciones: [],
      estadoRevision: 'en-edicion',
      motivoRechazo: null,
      versionAutorizada: null,
      enNuevaVersion: false,
      versiones: [],
      fotoAutorizada: null,
      historial: [{ id: 1, fecha: new Date(), usuario: this.datos.usuarioActual(), tipo: 'alta', comentario: null }],
    });
    this.datos.modelos = [modelo, ...this.datos.modelos];
    return this.datos.responder(modelo);
  }

  guardarCorrida(idModelo: number, idCorrida: number, puntosProcesados: number[]): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({ ...modelo, idCorrida, puntosProcesados }));
  }

  agregarFotos(idModelo: number, fotos: INuevaFoto[]): Promise<IModelo> {
    const primerId = this.siguienteIdFoto();
    return this.modificar(idModelo, (modelo) => ({ ...modelo, fotos: agregarFotos(modelo.fotos, fotos, primerId) }));
  }

  quitarFoto(idModelo: number, idFoto: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({ ...modelo, fotos: quitarFoto(modelo.fotos, idFoto) }));
  }

  marcarFotoPrincipal(idModelo: number, idFoto: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({ ...modelo, fotos: marcarFotoPrincipal(modelo.fotos, idFoto) }));
  }

  guardarVideo(idModelo: number, rutaVideo: string | null): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({ ...modelo, rutaVideo }));
  }

  guardarPiezas(idModelo: number, piezas: IPiezaModelo[]): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({ ...modelo, piezas }));
  }

  guardarCombinacion(idModelo: number, combinacion: ICombinacion): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      if (modelo.combinaciones.some((item) => item.id !== combinacion.id && item.codigo === combinacion.codigo)) {
        throw new Error('Ya existe una combinación con el código ' + combinacion.codigo + '.');
      }
      const existe = modelo.combinaciones.some((item) => item.id === combinacion.id);
      const nueva = existe ? combinacion : { ...combinacion, id: this.siguienteIdCombinacion() };
      return {
        ...modelo,
        combinaciones: existe
          ? modelo.combinaciones.map((item) => (item.id === combinacion.id ? nueva : item))
          : [...modelo.combinaciones, nueva],
      };
    });
  }

  agregarFotosCombinacion(idModelo: number, idCombinacion: number, fotos: INuevaFoto[]): Promise<IModelo> {
    const primerId = this.siguienteIdFoto();
    return this.modificarCombinacion(idModelo, idCombinacion, (combinacion) => ({ ...combinacion, fotos: agregarFotos(combinacion.fotos, fotos, primerId) }));
  }

  quitarFotoCombinacion(idModelo: number, idCombinacion: number, idFoto: number): Promise<IModelo> {
    return this.modificarCombinacion(idModelo, idCombinacion, (combinacion) => ({ ...combinacion, fotos: quitarFoto(combinacion.fotos, idFoto) }));
  }

  marcarFotoPrincipalCombinacion(idModelo: number, idCombinacion: number, idFoto: number): Promise<IModelo> {
    return this.modificarCombinacion(idModelo, idCombinacion, (combinacion) => ({ ...combinacion, fotos: marcarFotoPrincipal(combinacion.fotos, idFoto) }));
  }

  eliminarCombinacion(idModelo: number, idCombinacion: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => ({
      ...modelo,
      combinaciones: modelo.combinaciones.filter((item) => item.id !== idCombinacion),
    }));
  }

  enviarARevision(idModelo: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => this.conEvento({ ...modelo, estadoRevision: 'en-revision', motivoRechazo: null }, 'envio-revision', null));
  }

  autorizar(idModelo: number, version: IVersionModelo | null): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => this.conEvento({
      ...modelo,
      estadoRevision: 'autorizado',
      versionAutorizada: version?.numero ?? modelo.versionAutorizada,
      enNuevaVersion: false,
      versiones: version
        ? [...modelo.versiones, { ...version, foto: fotoModelo(modelo) }]
        : modelo.versiones.map((item) => (item.numero === modelo.versionAutorizada && !item.foto ? { ...item, foto: fotoModelo(modelo) } : item)),
      fotoAutorizada: fotoModelo(modelo),
    }, 'autorizacion', version ? 'Versión ' + version.numero : 'Sin cambios contra la versión ' + modelo.versionAutorizada));
  }

  rechazar(idModelo: number, motivo: string): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => this.conEvento({ ...modelo, estadoRevision: 'en-edicion', motivoRechazo: motivo }, 'rechazo', motivo));
  }

  nuevaVersion(idModelo: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => this.conEvento({ ...modelo, estadoRevision: 'en-edicion', enNuevaVersion: true, motivoRechazo: null }, 'nueva-version', null));
  }

  liberarCombinacion(idModelo: number, idCombinacion: number, version: IVersionCombinacion): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      const combinaciones = modelo.combinaciones.map((combinacion): ICombinacion => {
        if (combinacion.id !== idCombinacion) {
          return combinacion;
        }
        const existente = combinacion.versiones.some((item) => item.numero === version.numero);
        const versiones = existente
          ? combinacion.versiones.map((item) => (item.numero === version.numero
            ? { ...item, estado: 'liberada' as const, detalle: item.detalle ?? structuredClone(combinacion.detalle) }
            : { ...item, estado: 'obsoleta' as const }))
          : [...combinacion.versiones.map((item) => ({ ...item, estado: 'obsoleta' as const })), { ...version, detalle: structuredClone(combinacion.detalle) }];
        return {
          ...combinacion,
          estado: 'liberada',
          version: version.numero,
          fechaVigencia: existente ? combinacion.fechaVigencia ?? version.fechaLiberacion : version.fechaLiberacion,
          detalleLiberado: structuredClone(combinacion.detalle),
          versiones,
        };
      });
      const codigo = combinaciones.find((item) => item.id === idCombinacion)?.codigo ?? '';
      return this.conEvento({ ...modelo, combinaciones }, 'liberacion-combinacion', codigo + ' versión ' + version.numero);
    });
  }

  marcarCombinacionObsoleta(idModelo: number, idCombinacion: number, motivo: string | null): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      const combinaciones = modelo.combinaciones.map((combinacion): ICombinacion => (combinacion.id === idCombinacion
        ? { ...combinacion, estado: 'obsoleta', motivoObsoleta: motivo, versiones: combinacion.versiones.map((item) => ({ ...item, estado: 'obsoleta' as const })) }
        : combinacion));
      const codigo = combinaciones.find((item) => item.id === idCombinacion)?.codigo ?? '';
      return this.conEvento({ ...modelo, combinaciones }, 'combinacion-obsoleta', codigo + (motivo ? ' · ' + motivo : ''));
    });
  }

  hacerVigenteModelo(idModelo: number, numero: number, motivo: string): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      const foto = modelo.versiones.find((item) => item.numero === numero)?.foto;
      if (!foto) {
        throw new Error('La versión V' + numero + ' no tiene foto guardada.');
      }
      return this.conEvento({
        ...modelo,
        idCorrida: foto.idCorrida,
        puntosProcesados: [...foto.puntosProcesados],
        piezas: structuredClone(foto.piezas),
        versionAutorizada: numero,
        fotoAutorizada: structuredClone(foto),
      }, 'vigencia-modelo', 'V' + modelo.versionAutorizada + ' → V' + numero + ' · ' + motivo);
    });
  }

  hacerVigenteCombinacion(idModelo: number, idCombinacion: number, numero: number, motivo: string): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      let comentario = '';
      const combinaciones = modelo.combinaciones.map((combinacion): ICombinacion => {
        if (combinacion.id !== idCombinacion) {
          return combinacion;
        }
        const detalle = combinacion.versiones.find((item) => item.numero === numero)?.detalle;
        if (!detalle) {
          throw new Error('La versión V' + numero + ' no tiene detalle guardado.');
        }
        comentario = combinacion.codigo + ' V' + combinacion.version + ' → V' + numero + ' · ' + motivo;
        return {
          ...combinacion,
          estado: 'liberada',
          motivoObsoleta: null,
          version: numero,
          fechaVigencia: new Date(),
          detalle: structuredClone(detalle),
          detalleLiberado: structuredClone(detalle),
          versiones: combinacion.versiones.map((item) => ({ ...item, estado: item.numero === numero ? 'liberada' as const : 'obsoleta' as const })),
        };
      });
      return this.conEvento({ ...modelo, combinaciones }, 'vigencia-combinacion', comentario);
    });
  }

  pasarCombinacionABorrador(idModelo: number, idCombinacion: number): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      const combinaciones = modelo.combinaciones.map((combinacion): ICombinacion =>
        combinacion.id === idCombinacion ? { ...combinacion, estado: 'borrador' } : combinacion,
      );
      const codigo = combinaciones.find((item) => item.id === idCombinacion)?.codigo ?? '';
      return this.conEvento({ ...modelo, combinaciones }, 'nueva-version-combinacion', codigo);
    });
  }

  private async modificar(idModelo: number, cambio: (modelo: IModelo) => IModelo): Promise<IModelo> {
    const actual = this.datos.modelos.find((item) => item.id === idModelo);
    if (!actual) {
      return this.datos.rechazar('El modelo ya no existe.');
    }
    let modificado: IModelo;
    try {
      modificado = this.auditarCombinaciones(actual, this.datos.cambio(actual, cambio(structuredClone(actual))));
    } catch (error) {
      return this.datos.rechazar(error instanceof Error ? error.message : 'No se pudo guardar el modelo.');
    }
    this.datos.modelos = this.datos.modelos.map((item) => (item.id === idModelo ? modificado : item));
    return this.datos.responder(modificado);
  }

  private auditarCombinaciones(anterior: IModelo, modelo: IModelo): IModelo {
    const previas = new Map(anterior.combinaciones.map((combinacion) => [combinacion.id, combinacion]));
    return {
      ...modelo,
      combinaciones: modelo.combinaciones.map((combinacion) => {
        const previa = previas.get(combinacion.id);
        if (!previa) {
          return this.datos.alta(combinacion);
        }
        return JSON.stringify(previa) === JSON.stringify(combinacion) ? combinacion : this.datos.cambio(previa, combinacion);
      }),
    };
  }

  private modificarCombinacion(idModelo: number, idCombinacion: number, cambio: (combinacion: ICombinacion) => ICombinacion): Promise<IModelo> {
    return this.modificar(idModelo, (modelo) => {
      if (!modelo.combinaciones.some((item) => item.id === idCombinacion)) {
        throw new Error('La combinación ya no existe.');
      }
      return { ...modelo, combinaciones: modelo.combinaciones.map((item) => (item.id === idCombinacion ? cambio(item) : item)) };
    });
  }

  private conEvento(modelo: IModelo, tipo: TipoEventoModelo, comentario: string | null): IModelo {
    const id = modelo.historial.reduce((mayor, evento) => Math.max(mayor, evento.id), 0) + 1;
    return { ...modelo, historial: [...modelo.historial, { id, fecha: new Date(), usuario: this.datos.usuarioActual(), tipo, comentario }] };
  }

  private siguienteIdFoto(): number {
    return this.datos.modelos.flatMap((modelo) => [...modelo.fotos, ...modelo.combinaciones.flatMap((combinacion) => combinacion.fotos)]).reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1;
  }

  private siguienteIdCombinacion(): number {
    return this.datos.modelos.flatMap((modelo) => modelo.combinaciones).reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1;
  }
}

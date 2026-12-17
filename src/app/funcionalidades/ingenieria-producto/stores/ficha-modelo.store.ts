import { computed, inject } from '@angular/core';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { AutorizarModeloCasoUso } from '../casos-uso/autorizar-modelo.caso-uso';
import { EliminarCombinacionCasoUso } from '../casos-uso/eliminar-combinacion.caso-uso';
import { EnviarModeloRevisionCasoUso } from '../casos-uso/enviar-modelo-revision.caso-uso';
import { MarcarObsoletaCasoUso } from '../casos-uso/marcar-obsoleta.caso-uso';
import { LiberarCombinacionCasoUso } from '../casos-uso/liberar-combinacion.caso-uso';
import { PERMISOS_INGENIERIA } from '../constantes/ingenieria-producto.constantes';
import { PERMISOS_PRUEBA_INGENIERIA } from '../datos-prueba/catalogos.datos-prueba';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import {
  DATOS_OTRAS_AREAS_VACIOS,
  DETALLE_COMBINACION_VACIO,
  ICombinacion,
  IDetalleCombinacion,
  IValoresCombinacion,
  AccionDetalle,
} from '../modelos/combinacion.interface';
import { IAltaModelo, IModelo } from '../modelos/modelo.interface';
import { IConsumoTallaPieza, IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { consumosPorTalla, erroresConsumoPieza } from '../utilidades/consumo.utilidades';
import { ArchivosServicio } from '../servicios/archivos.servicio';
import { ModelosServicio } from '../servicios/modelos.servicio';
import {
  avisoCopiaDetalle,
  consumosDetalle,
  copiarDetalle,
  errorNuevoImporte,
  gruposDetalle,
  normalizarDetalle,
  redondearImporte,
  tamanosDetalle,
  codigoCombinacion,
  codigoConGuiones,
  conEquivalencia,
  equivalenciaCombinacion,
  erroresImportes,
  erroresValoresCombinacion,
  limpiarSku,
  materialesCompletos,
  segmentosCodigo,
  skuDuplicados,
  valoresEquivalencia,
} from '../utilidades/combinacion.utilidades';
import { puntosCorrida, tallasCorrida, tallasDePuntos } from '../utilidades/corrida.utilidades';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import { precostoDetalle } from '../utilidades/precosto.utilidades';
import { IPrecostoCombinacion } from '../modelos/precosto.interface';
import { contextoCambiosModelo } from '../utilidades/version-modelo.utilidades';
import { CatalogosIngenieriaStore } from './catalogos-ingenieria.store';
import { IPrevisualizacionAutorizacion, IPrevisualizacionLiberacion } from '../modelos/casos-uso.interface';

type EstadoFichaModelo = {
  modelo: IModelo | null;
  cargando: boolean;
  procesando: boolean;
  error: string | null;
  idCombinacionDetalle: number | null;
  idCombinacionSku: number | null;
  borradorDetalle: { idCombinacion: number; detalle: IDetalleCombinacion; avisoCopia: string | null } | null;
  errorImporteDetalle: string | null;
};

const estadoInicial: EstadoFichaModelo = {
  modelo: null,
  cargando: false,
  procesando: false,
  error: null,
  idCombinacionDetalle: null,
  idCombinacionSku: null,
  borradorDetalle: null,
  errorImporteDetalle: null,
};

export const FichaModeloStore = signalStore(
  withState(estadoInicial),
  withComputed((store, catalogos = inject(CatalogosIngenieriaStore), autenticacion = inject(AutenticacionStore)) => {
    const corrida = computed(() => catalogos.corridas().find((item) => item.id === store.modelo()?.idCorrida) ?? null);
    const permisos = computed(() => new Set([...autenticacion.permisos(), ...PERMISOS_PRUEBA_INGENIERIA]));
    const combinaciones = computed(() => store.modelo()?.combinaciones ?? []);
    const combinacionDetalle = computed(() => combinaciones().find((item) => item.id === store.idCombinacionDetalle()) ?? combinaciones()[0] ?? null);
    const puntos = computed(() => tallasCorrida(corrida()).length);
    const detalleGuardado = computed(() => normalizarDetalle(combinacionDetalle()?.detalle ?? null, store.modelo()?.piezas ?? [], catalogos.piezas(), puntos()));
    const borradorVigente = computed(() => {
      const borrador = store.borradorDetalle();
      return borrador && borrador.idCombinacion === combinacionDetalle()?.id ? borrador : null;
    });
    const detalleEdicion = computed(() => borradorVigente()?.detalle ?? detalleGuardado());
    return {
      combinacionDetalle,
      detalleEdicion,
      avisoCopiaDetalle: computed(() => borradorVigente()?.avisoCopia ?? null),
      hayCambiosDetalle: computed(() => !!combinacionDetalle() && JSON.stringify(detalleGuardado()) !== JSON.stringify(detalleEdicion())),
      gruposDetalle: computed(() => gruposDetalle(detalleEdicion(), store.modelo()?.piezas ?? [], {
        piezas: catalogos.piezas(),
        materiales: catalogos.materiales(),
        departamentos: catalogos.departamentos(),
        unidades: catalogos.registrosDe('unidades-medida'),
      })),
      erroresImporteDetalle: computed(() => erroresImportes(detalleEdicion().importes)),
      consumosDetalle: computed(() => consumosDetalle(detalleEdicion(), store.modelo()?.piezas ?? [], corrida())),
      porcentajeConsumoCorrida: computed(() => corrida()?.porcentajeConsumo ?? 0),
      tamanosDetalle: computed(() => tamanosDetalle(detalleEdicion(), catalogos.materiales(), catalogos.corridas())),
      editable: computed(() => store.modelo()?.estadoRevision === 'en-edicion'),
      corrida,
      tallas: computed(() => tallasCorrida(corrida())),
      tallaBase: computed(() => (corrida() ? corrida()!.tallaBase : '')),
      puntosProcesados: computed(() => store.modelo()?.puntosProcesados ?? []),
      tallasProcesadas: computed(() => tallasDePuntos(corrida(), store.modelo()?.puntosProcesados ?? [])),
      precostoDetalle: computed<IPrecostoCombinacion | null>(() => {
        const detalle = detalleEdicion();
        const modelo = store.modelo();
        if (!combinacionDetalle() || !modelo) {
          return null;
        }
        return precostoDetalle(detalle, modelo.piezas, tallasCorrida(corrida()), corrida()?.tallaBase ?? '', {
          materiales: catalogos.materiales(),
          unidades: catalogos.registrosDe('unidades-medida'),
          corridas: catalogos.corridas(),
          tiposCambio: catalogos.tiposCambio(),
          departamentos: catalogos.departamentos(),
          centrosCostos: catalogos.registrosDe('centros-costos'),
        });
      }),
      puedeAutorizar: computed(() => permisos().has(PERMISOS_INGENIERIA.autorizarModelo)),
      puedeLiberar: computed(() => permisos().has(PERMISOS_INGENIERIA.liberarCombinacion)),
      usuario: computed(() => autenticacion.usuario()?.codigo ?? 'usuario'),
      faltantesRevision: computed(() => (store.modelo() ? EnviarModeloRevisionCasoUso.faltantes(store.modelo()!) : [])),
      previsualizacionAutorizacion: computed<IPrevisualizacionAutorizacion | null>(() =>
        (store.modelo() ? AutorizarModeloCasoUso.previsualizar(store.modelo()!, contextoCambiosModelo(catalogos)) : null)),
      combinacionSku: computed(() => combinaciones().find((item) => item.id === store.idCombinacionSku()) ?? combinaciones()[0] ?? null),
      materialesCompletosPorCombinacion: computed(() => new Map(combinaciones().map((combinacion) => [
        combinacion.id,
        materialesCompletos(combinacion, store.modelo()?.piezas ?? [], catalogos.piezas()),
      ]))),
      piezasConMaterialAsignado: computed(() => new Set(combinaciones().flatMap((combinacion) =>
        combinacion.detalle.piezas.filter((pieza) => pieza.codigoMaterial).map((pieza) => pieza.idPiezaModelo),
      ))),
      codigosConGuiones: computed(() => new Map(combinaciones().map((combinacion) => [
        combinacion.id,
        codigoConGuiones(segmentosCodigo(store.modelo()?.codigo ?? '', combinacion.valores, catalogos.parametros(), catalogos.registrosDe('accesorios'))),
      ]))),
    };
  }),
  withMethods((
    store,
    catalogos = inject(CatalogosIngenieriaStore),
    modelosServicio = inject(ModelosServicio),
    archivosServicio = inject(ArchivosServicio),
    enviarRevision = inject(EnviarModeloRevisionCasoUso),
    autorizarModelo = inject(AutorizarModeloCasoUso),
    liberarCombinacion = inject(LiberarCombinacionCasoUso),
    eliminarCombinacion = inject(EliminarCombinacionCasoUso),
    marcarObsoleta = inject(MarcarObsoletaCasoUso),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => {
    async function procesar(operacion: () => Promise<IModelo>): Promise<boolean> {
      patchState(store, { procesando: true, error: null });
      try {
        patchState(store, { modelo: await operacion() });
        return true;
      } catch (error: unknown) {
        patchState(store, { error: mensajeDeError(error, manejadorErrores) });
        return false;
      } finally {
        patchState(store, { procesando: false });
      }
    }

    function modeloActual(): IModelo {
      const modelo = store.modelo();
      if (!modelo) {
        throw new ErrorReglaIngenieria('No hay un modelo cargado.');
      }
      return modelo;
    }

    function exigirEdicion(): IModelo {
      const modelo = modeloActual();
      if (modelo.estadoRevision !== 'en-edicion') {
        throw new ErrorReglaIngenieria('El modelo está ' + (modelo.estadoRevision === 'autorizado' ? 'autorizado' : 'en revisión') + ': no se puede cambiar.');
      }
      return modelo;
    }

    function combinacionEditable(idCombinacion: number): ICombinacion {
      const combinacion = exigirEdicion().combinaciones.find((item) => item.id === idCombinacion);
      if (!combinacion) {
        throw new ErrorReglaIngenieria('La combinación ya no existe.');
      }
      if (combinacion.estado !== 'borrador') {
        throw new ErrorReglaIngenieria('La combinación está liberada (solo lectura). Pásala a borrador para cambiarla.');
      }
      return combinacion;
    }

    function construirCodigo(valores: IValoresCombinacion): string {
      const modelo = modeloActual();
      const parametros = catalogos.parametros();
      const codigo = codigoCombinacion(segmentosCodigo(modelo.codigo, valores, parametros, catalogos.registrosDe('accesorios')));
      const errores = erroresValoresCombinacion(valores, parametros, codigo);
      if (errores.length) {
        throw new ErrorReglaIngenieria(errores[0], errores);
      }
      return codigo;
    }

    return {
      async cargar(id: number): Promise<void> {
        patchState(store, { cargando: true, error: null, modelo: null });
        try {
          const [modelo] = await Promise.all([modelosServicio.obtener(id), catalogos.cargarTodo()]);
          patchState(store, { modelo, idCombinacionDetalle: null, idCombinacionSku: null });
        } catch (error: unknown) {
          patchState(store, { error: mensajeDeError(error, manejadorErrores) });
        } finally {
          patchState(store, { cargando: false });
        }
      },

      async prepararAlta(): Promise<void> {
        patchState(store, { cargando: true, error: null, modelo: null });
        await catalogos.cargarTodo();
        patchState(store, { cargando: false });
      },

      crear(alta: IAltaModelo): Promise<boolean> {
        return procesar(async () => {
          const rutas = await Promise.all(alta.fotos.map((foto) => archivosServicio.subir(foto.archivo, 'fotos-modelos')));
          const fotos = alta.fotos.map((foto, indice) => ({ ruta: rutas[indice], principal: foto.principal }));
          return modelosServicio.crear({ ...alta.datos, fotos });
        });
      },

      agregarFotos(archivos: File[]): Promise<boolean> {
        return procesar(async () => {
          const modelo = modeloActual();
          const rutas = await Promise.all(archivos.map((archivo) => archivosServicio.subir(archivo, 'fotos-modelos')));
          return modelosServicio.agregarFotos(modelo.id, rutas.map((ruta) => ({ ruta, principal: false })));
        });
      },

      quitarFoto(idFoto: number): Promise<boolean> {
        return procesar(async () => modelosServicio.quitarFoto(modeloActual().id, idFoto));
      },

      marcarFotoPrincipal(idFoto: number): Promise<boolean> {
        return procesar(async () => modelosServicio.marcarFotoPrincipal(modeloActual().id, idFoto));
      },

      subirVideo(archivo: File): Promise<boolean> {
        return procesar(async () => {
          const modelo = modeloActual();
          const ruta = await archivosServicio.subir(archivo, 'videos-modelos');
          return modelosServicio.guardarVideo(modelo.id, ruta);
        });
      },

      quitarVideo(): Promise<boolean> {
        return procesar(async () => modelosServicio.guardarVideo(modeloActual().id, null));
      },

      guardarCorrida(idCorrida: number): Promise<boolean> {
        const puntos = puntosCorrida(catalogos.corridas().find((item) => item.id === idCorrida));
        return procesar(async () => modelosServicio.guardarCorrida(exigirEdicion().id, idCorrida, puntos));
      },

      guardarPuntosProcesados(puntos: number[]): Promise<boolean> {
        return procesar(async () => {
          const modelo = exigirEdicion();
          if (!modelo.idCorrida) {
            throw new ErrorReglaIngenieria('Elige primero la corrida del modelo.');
          }
          if (!puntos.length) {
            throw new ErrorReglaIngenieria('Marca al menos una talla a procesar.');
          }
          return modelosServicio.guardarCorrida(modelo.id, modelo.idCorrida, [...puntos].sort((a, b) => a - b));
        });
      },

      consumosPieza(pieza: IPiezaModelo): IConsumoTallaPieza[] {
        return consumosPorTalla(pieza, store.corrida());
      },

      guardarPiezas(piezas: IPiezaModelo[]): Promise<boolean> {
        return procesar(async () => {
          const modelo = exigirEdicion();
          const enUso = new Set(modelo.combinaciones.flatMap((combinacion) =>
            combinacion.detalle.piezas.filter((pieza) => pieza.codigoMaterial).map((pieza) => pieza.idPiezaModelo),
          ));
          const quitadas = modelo.piezas.filter((pieza) => enUso.has(pieza.id) && !piezas.some((item) => item.id === pieza.id));
          if (quitadas.length) {
            throw new ErrorReglaIngenieria('No se puede quitar una pieza que tiene material en alguna combinación.');
          }
          const errores = [...new Set(piezas.flatMap((pieza) => erroresConsumoPieza(pieza)))];
          if (errores.length) {
            throw new ErrorReglaIngenieria('Las piezas no se pueden guardar. ' + errores.join(' '), errores);
          }
          return modelosServicio.guardarPiezas(modelo.id, piezas.map((pieza) => ({ ...pieza, porcentajePunto: pieza.porcentajePunto ?? null, consumosPunto: pieza.consumosPunto ?? {} })));
        });
      },

      codigoPrevio(valores: IValoresCombinacion): { codigo: string; conGuiones: string; errores: string[] } {
        const modelo = store.modelo();
        if (!modelo) {
          return { codigo: '', conGuiones: '', errores: [] };
        }
        const segmentos = segmentosCodigo(modelo.codigo, valores, catalogos.parametros(), catalogos.registrosDe('accesorios'));
        const codigo = codigoCombinacion(segmentos);
        const duplicada = modelo.combinaciones.some((item) => item.codigo === codigo);
        return {
          codigo,
          conGuiones: codigoConGuiones(segmentos),
          errores: [...erroresValoresCombinacion(valores, catalogos.parametros(), codigo), ...(duplicada ? ['Ya existe una combinación con ese código.'] : [])],
        };
      },

      agregarCombinacion(valores: IValoresCombinacion): Promise<boolean> {
        return procesar(async () => {
          const modelo = exigirEdicion();
          const nueva: ICombinacion = {
            id: 0,
            codigo: construirCodigo(valores),
            valores,
            estado: 'borrador',
            version: 1,
            fechaVigencia: null,
            motivoObsoleta: null,
            detalle: structuredClone(DETALLE_COMBINACION_VACIO),
            sku: {},
            fotos: [],
            ...DATOS_OTRAS_AREAS_VACIOS,
            versiones: [],
            detalleLiberado: null,
          };
          return modelosServicio.guardarCombinacion(modelo.id, nueva);
        });
      },

      copiarCombinacion(idOrigen: number, valores: IValoresCombinacion): Promise<boolean> {
        return procesar(async () => {
          const modelo = exigirEdicion();
          const origen = modelo.combinaciones.find((item) => item.id === idOrigen);
          if (!origen) {
            throw new ErrorReglaIngenieria('La combinación de origen ya no existe.');
          }
          const copia: ICombinacion = {
            id: 0,
            codigo: construirCodigo(valores),
            valores,
            estado: 'borrador',
            version: 1,
            fechaVigencia: null,
            motivoObsoleta: null,
            detalle: structuredClone(origen.detalle),
            sku: {},
            fotos: [],
            ...DATOS_OTRAS_AREAS_VACIOS,
            versiones: [],
            detalleLiberado: null,
          };
          return modelosServicio.guardarCombinacion(modelo.id, copia);
        });
      },

      eliminarCombinacion(idCombinacion: number): Promise<boolean> {
        return procesar(() => eliminarCombinacion.ejecutar({ modelo: modeloActual(), idCombinacion }));
      },

      pasarCombinacionABorrador(idCombinacion: number): Promise<boolean> {
        return procesar(async () => {
          const modelo = exigirEdicion();
          const combinacion = modelo.combinaciones.find((item) => item.id === idCombinacion);
          if (combinacion?.estado !== 'liberada') {
            throw new ErrorReglaIngenieria('Solo una combinación liberada vuelve a borrador.');
          }
          return modelosServicio.pasarCombinacionABorrador(modelo.id, idCombinacion);
        });
      },

      async guardarDetalle(idCombinacion: number, detalle: IDetalleCombinacion): Promise<boolean> {
        const guardado = await procesar(async () => {
          const combinacion = combinacionEditable(idCombinacion);
          const errores = erroresImportes(detalle.importes);
          if (errores.length) {
            throw new ErrorReglaIngenieria(errores[0], errores);
          }
          return modelosServicio.guardarCombinacion(modeloActual().id, { ...combinacion, detalle });
        });
        if (guardado) {
          patchState(store, { borradorDetalle: null, errorImporteDetalle: null });
        }
        return guardado;
      },

      guardarSku(idCombinacion: number, sku: Record<number, string>): Promise<boolean> {
        return procesar(async () => {
          const combinacion = combinacionEditable(idCombinacion);
          const limpio = limpiarSku(sku);
          const repetidos = skuDuplicados(modeloActual().combinaciones, idCombinacion, limpio);
          if (repetidos.length) {
            throw new ErrorReglaIngenieria('El SKU ' + repetidos.join(', ') + ' ya se usa en este modelo.');
          }
          return modelosServicio.guardarCombinacion(modeloActual().id, { ...combinacion, sku: limpio });
        });
      },

      agregarFotosCombinacion(idCombinacion: number, archivos: File[]): Promise<boolean> {
        return procesar(async () => {
          const modelo = modeloActual();
          const rutas = await Promise.all(archivos.map((archivo) => archivosServicio.subir(archivo, 'fotos-combinaciones')));
          return modelosServicio.agregarFotosCombinacion(modelo.id, idCombinacion, rutas.map((ruta) => ({ ruta, principal: false })));
        });
      },

      quitarFotoCombinacion(idCombinacion: number, idFoto: number): Promise<boolean> {
        return procesar(async () => modelosServicio.quitarFotoCombinacion(modeloActual().id, idCombinacion, idFoto));
      },

      marcarFotoPrincipalCombinacion(idCombinacion: number, idFoto: number): Promise<boolean> {
        return procesar(async () => modelosServicio.marcarFotoPrincipalCombinacion(modeloActual().id, idCombinacion, idFoto));
      },

      enviarARevision(): Promise<boolean> {
        return procesar(() => enviarRevision.ejecutar(modeloActual()));
      },

      autorizar(motivo: string | null): Promise<boolean> {
        return procesar(() => autorizarModelo.ejecutar({
          modelo: modeloActual(),
          tienePermiso: store.puedeAutorizar(),
          usuario: store.usuario(),
          contexto: contextoCambiosModelo(catalogos),
          motivo,
        }));
      },

      rechazar(motivo: string): Promise<boolean> {
        return procesar(async () => {
          const modelo = modeloActual();
          if (!store.puedeAutorizar()) {
            throw new ErrorReglaIngenieria('No tienes permiso para rechazar modelos.');
          }
          if (modelo.estadoRevision !== 'en-revision') {
            throw new ErrorReglaIngenieria('Solo se rechaza un modelo que está en revisión.');
          }
          if (!motivo.trim()) {
            throw new ErrorReglaIngenieria('Escribe el motivo del rechazo.');
          }
          return modelosServicio.rechazar(modelo.id, motivo.trim());
        });
      },

      nuevaVersion(): Promise<boolean> {
        return procesar(async () => {
          const modelo = modeloActual();
          if (modelo.estadoRevision !== 'autorizado') {
            throw new ErrorReglaIngenieria('Solo un modelo autorizado puede abrir una nueva versión.');
          }
          return modelosServicio.nuevaVersion(modelo.id);
        });
      },

      previsualizarLiberacion(idCombinacion: number): IPrevisualizacionLiberacion | string {
        try {
          return LiberarCombinacionCasoUso.previsualizar({
            modelo: modeloActual(),
            idCombinacion,
            catalogoPiezas: catalogos.piezas(),
            tienePermiso: store.puedeLiberar(),
            usuario: store.usuario(),
          });
        } catch (error: unknown) {
          return mensajeDeError(error, manejadorErrores);
        }
      },

      liberar(idCombinacion: number, motivo: string | null): Promise<boolean> {
        return procesar(() => liberarCombinacion.ejecutar({
          modelo: modeloActual(),
          idCombinacion,
          catalogoPiezas: catalogos.piezas(),
          tienePermiso: store.puedeLiberar(),
          usuario: store.usuario(),
          motivo,
        }));
      },

      bloqueoObsoleta(idCombinacion: number): string | null {
        const modelo = store.modelo();
        return modelo ? MarcarObsoletaCasoUso.bloqueo({ modelo, idCombinacion, tienePermiso: store.puedeLiberar() }) : 'No hay un modelo cargado.';
      },

      marcarObsoleta(idCombinacion: number, motivo: string | null): Promise<boolean> {
        return procesar(() => marcarObsoleta.ejecutar({ modelo: modeloActual(), idCombinacion, tienePermiso: store.puedeLiberar(), motivo }));
      },

      seleccionarCombinacionDetalle(idCombinacionDetalle: number | null): void {
        patchState(store, { idCombinacionDetalle, errorImporteDetalle: null });
      },

      editarDetalle(accion: AccionDetalle): void {
        const combinacion = store.combinacionDetalle();
        if (!combinacion) {
          return;
        }
        const actual = store.detalleEdicion();
        const aviso = store.avisoCopiaDetalle();
        const fijar = (detalle: IDetalleCombinacion, avisoCopia: string | null = aviso) =>
          patchState(store, { borradorDetalle: { idCombinacion: combinacion.id, detalle, avisoCopia } });
        switch (accion.tipo) {
          case 'material-grupo': {
            const ids = new Set(accion.idsPiezaModelo);
            fijar({ ...actual, piezas: actual.piezas.map((pieza) => (ids.has(pieza.idPiezaModelo) ? { ...pieza, codigoMaterial: accion.codigoMaterial } : pieza)) });
            return;
          }
          case 'pieza':
            fijar({ ...actual, piezas: actual.piezas.map((pieza) => (pieza.idPiezaModelo === accion.idPiezaModelo ? { ...pieza, ...accion.cambios } : pieza)) });
            return;
          case 'concepto':
            fijar({ ...actual, conceptos: actual.conceptos.map((concepto) => (concepto.idPieza === accion.idPieza ? { ...concepto, texto: accion.texto } : concepto)) });
            return;
          case 'tamano':
            fijar({
              ...actual,
              equivalencias: actual.equivalencias.map((item) => (item.tipo === 'tamano' && item.idPiezaModelo === accion.idPiezaModelo
                ? { ...item, valores: { ...item.valores, [accion.punto]: accion.valor } }
                : item)),
            });
            return;
          case 'equivalencia-sistema': {
            const sistema = store.corrida()?.equivalencias.find((item) => item.id === accion.idSistema);
            fijar(conEquivalencia(actual, sistema
              ? { tipo: 'equivalencia', idPiezaModelo: null, idSistemaCorrida: sistema.id, valores: valoresEquivalencia(store.tallas(), sistema.valores) }
              : null));
            return;
          }
          case 'equivalencia-manual':
            fijar(conEquivalencia(actual, { tipo: 'equivalencia', idPiezaModelo: null, idSistemaCorrida: null, valores: valoresEquivalencia(store.tallas(), {}) }));
            return;
          case 'equivalencia-valor': {
            const equivalencia = equivalenciaCombinacion(actual);
            if (equivalencia) {
              fijar(conEquivalencia(actual, { ...equivalencia, valores: { ...equivalencia.valores, [accion.punto]: accion.valor.trim() || null } }));
            }
            return;
          }
          case 'agregar-importe': {
            const error = errorNuevoImporte(actual.importes, accion.idDepartamento, accion.idCentroCosto, accion.importe);
            patchState(store, { errorImporteDetalle: error });
            if (!error) {
              fijar({ ...actual, importes: [...actual.importes, { idDepartamento: accion.idDepartamento!, idCentroCosto: accion.idCentroCosto!, importe: redondearImporte(accion.importe) }] });
            }
            return;
          }
          case 'importe':
            fijar({ ...actual, importes: actual.importes.map((item, posicion) => (posicion === accion.indice ? { ...item, importe: redondearImporte(accion.valor) } : item)) });
            return;
          case 'quitar-importe':
            fijar({ ...actual, importes: actual.importes.filter((_, posicion) => posicion !== accion.indice) });
            return;
          case 'copiar': {
            const modelo = store.modelo();
            const origen = modelo?.combinaciones.find((item) => item.id === accion.idOrigen);
            if (!modelo || !origen) {
              return;
            }
            const { detalle, omitidas } = copiarDetalle(origen.detalle, modelo.piezas);
            fijar(normalizarDetalle(detalle, modelo.piezas, catalogos.piezas(), store.tallas().length), avisoCopiaDetalle(store.codigosConGuiones().get(origen.id) ?? origen.codigo, omitidas));
            return;
          }
          case 'descartar':
            patchState(store, { borradorDetalle: null, errorImporteDetalle: null });
            return;
        }
      },

      seleccionarCombinacionSku(idCombinacionSku: number | null): void {
        patchState(store, { idCombinacionSku });
      },
    };
  }),
);

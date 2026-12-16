import { computed, inject } from '@angular/core';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { HacerVigenteVersionCasoUso } from '../casos-uso/hacer-vigente-version.caso-uso';
import { PERMISOS_INGENIERIA } from '../constantes/ingenieria-producto.constantes';
import { PERMISOS_PRUEBA_INGENIERIA } from '../datos-prueba/catalogos.datos-prueba';
import { IModelo } from '../modelos/modelo.interface';
import { ICambioVersion, IComparacionVersion, IFilaVersion, TipoVersion } from '../modelos/version.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { codigoConGuiones, segmentosCodigo } from '../utilidades/combinacion.utilidades';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import { cambiosModelo, contextoCambiosModelo } from '../utilidades/version-modelo.utilidades';
import { cambiosPendientesCombinacion, filasVersiones, partirCambio } from '../utilidades/versiones.utilidades';
import { CatalogosIngenieriaStore } from './catalogos-ingenieria.store';
import { IPeticionHacerVigente, IPrevisualizacionVigencia } from '../modelos/casos-uso.interface';

type EstadoVersiones = {
  modelos: IModelo[];
  cargando: boolean;
  cargado: boolean;
  procesando: boolean;
  error: string | null;
  filtroModelo: number | null;
  filtroTipo: TipoVersion | null;
  claveSeleccionada: string | null;
  claveComparada: string | null;
};

const estadoInicial: EstadoVersiones = {
  modelos: [],
  cargando: false,
  cargado: false,
  procesando: false,
  error: null,
  filtroModelo: null,
  filtroTipo: null,
  claveSeleccionada: null,
  claveComparada: null,
};

export const VersionesStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ modelos }, catalogos = inject(CatalogosIngenieriaStore)) => {
    const filas = computed<IFilaVersion[]>(() => {
      const parametros = catalogos.parametros();
      const accesorios = catalogos.registrosDe('accesorios');
      return filasVersiones(modelos(), (modelo, combinacion) =>
        codigoConGuiones(segmentosCodigo(modelo.codigo, combinacion.valores, parametros, accesorios)));
    });
    return {
      filas,
      opcionesModelo: computed(() => {
        const conVersiones = new Set(filas().map((fila) => fila.idModelo));
        return modelos()
          .filter((modelo) => conVersiones.has(modelo.id))
          .map((modelo) => ({ etiqueta: modelo.codigo + ' · ' + modelo.descripcion, valor: modelo.id }));
      }),
    };
  }),
  withComputed(({ filas, filtroModelo, filtroTipo }) => {
    const filasFiltradas = computed(() => filas().filter((fila) =>
      (filtroModelo() === null || fila.idModelo === filtroModelo())
      && (filtroTipo() === null || fila.tipo === filtroTipo())));
    return {
      filasFiltradas,
      conteo: computed(() => ({
        total: filasFiltradas().length,
        modelos: filasFiltradas().filter((fila) => fila.tipo === 'modelo').length,
        combinaciones: filasFiltradas().filter((fila) => fila.tipo === 'combinacion').length,
      })),
      hayFiltros: computed(() => filtroModelo() !== null || filtroTipo() !== null),
    };
  }),
  withComputed(({ filasFiltradas, claveSeleccionada, claveComparada, modelos }, catalogos = inject(CatalogosIngenieriaStore)) => {
    const seleccionada = computed(() => filasFiltradas().find((fila) => fila.clave === claveSeleccionada()) ?? filasFiltradas()[0] ?? null);
    const modeloSeleccionado = computed(() => modelos().find((item) => item.id === seleccionada()?.idModelo) ?? null);
    return {
      seleccionada,
      puedeComparar: computed(() => {
        const fila = seleccionada();
        const modelo = modeloSeleccionado();
        if (!fila || !modelo) {
          return false;
        }
        return fila.tipo === 'modelo'
          ? modelo.fotoAutorizada !== null
          : modelo.combinaciones.find((item) => item.id === fila.idCombinacion)?.detalleLiberado != null;
      }),
      cambiosSeleccionada: computed<ICambioVersion[]>(() => (seleccionada()?.cambios ?? []).filter((cambio) => cambio.trim()).map(partirCambio)),
      comparacion: computed<IComparacionVersion | null>(() => {
        const fila = seleccionada();
        const modelo = modeloSeleccionado();
        if (!fila || !modelo || fila.clave !== claveComparada()) {
          return null;
        }
        if (fila.tipo === 'modelo') {
          if (!modelo.fotoAutorizada) {
            return null;
          }
          return {
            nombre: 'modelo ' + modelo.codigo,
            referencia: 'última autorización (V' + modelo.versionAutorizada + ')',
            registro: 'autorizar',
            cambios: cambiosModelo(modelo.fotoAutorizada, modelo, contextoCambiosModelo(catalogos)).map(partirCambio),
          };
        }
        const combinacion = modelo.combinaciones.find((item) => item.id === fila.idCombinacion);
        if (!combinacion?.detalleLiberado) {
          return null;
        }
        return {
          nombre: 'combinación ' + (fila.codigoCombinacion ?? combinacion.codigo),
          referencia: 'última liberación (V' + combinacion.version + ')',
          registro: 'liberar',
          cambios: cambiosPendientesCombinacion(modelo, combinacion, catalogos.piezas()),
        };
      }),
    };
  }),
  withMethods((
    store,
    catalogos = inject(CatalogosIngenieriaStore),
    modelosServicio = inject(ModelosServicio),
    hacerVigente = inject(HacerVigenteVersionCasoUso),
    autenticacion = inject(AutenticacionStore),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => {
    function peticionVigencia(): IPeticionHacerVigente | null {
      const fila = store.seleccionada();
      const modelo = store.modelos().find((item) => item.id === fila?.idModelo);
      if (!fila || !modelo) {
        return null;
      }
      const permisos = new Set([...autenticacion.permisos(), ...PERMISOS_PRUEBA_INGENIERIA]);
      return {
        modelo,
        tipo: fila.tipo,
        idCombinacion: fila.idCombinacion,
        numero: fila.numero,
        puedeAutorizar: permisos.has(PERMISOS_INGENIERIA.autorizarModelo),
        puedeLiberar: permisos.has(PERMISOS_INGENIERIA.liberarCombinacion),
        contexto: contextoCambiosModelo(catalogos),
      };
    }

    return {
      async listar(): Promise<void> {
        patchState(store, { cargando: true, error: null, claveComparada: null });
        try {
          const [modelos] = await Promise.all([modelosServicio.listar(), catalogos.cargarTodo()]);
          patchState(store, { modelos, cargado: true });
        } catch (error: unknown) {
          patchState(store, { error: mensajeDeError(error, manejadorErrores) });
        } finally {
          patchState(store, { cargando: false });
        }
      },
      aplicarFiltros(filtroModelo: number | null, filtroTipo: TipoVersion | null): void {
        patchState(store, { filtroModelo, filtroTipo, claveSeleccionada: null, claveComparada: null });
      },
      filtrarPorModelo(filtroModelo: number | null): void {
        patchState(store, { filtroModelo, claveComparada: null });
      },
      filtrarPorTipo(filtroTipo: TipoVersion | null): void {
        patchState(store, { filtroTipo, claveComparada: null });
      },
      limpiarFiltros(): void {
        patchState(store, { filtroModelo: null, filtroTipo: null, claveComparada: null });
      },
      seleccionar(claveSeleccionada: string): void {
        if (claveSeleccionada !== store.seleccionada()?.clave) {
          patchState(store, { claveSeleccionada, claveComparada: null });
        }
      },
      compararConActual(): void {
        const fila = store.seleccionada();
        if (fila && store.puedeComparar()) {
          patchState(store, { claveComparada: fila.clave });
        }
      },
      previsualizarVigencia(): IPrevisualizacionVigencia | string {
        const peticion = peticionVigencia();
        if (!peticion) {
          return 'Elige una versión.';
        }
        try {
          return HacerVigenteVersionCasoUso.previsualizar(peticion);
        } catch (error: unknown) {
          return mensajeDeError(error, manejadorErrores);
        }
      },
      async hacerVigente(motivo: string): Promise<string | null> {
        const peticion = peticionVigencia();
        if (!peticion) {
          return 'Elige una versión.';
        }
        patchState(store, { procesando: true });
        try {
          const actualizado = await hacerVigente.ejecutar({ ...peticion, motivo });
          patchState(store, {
            modelos: store.modelos().map((item) => (item.id === actualizado.id ? actualizado : item)),
            claveComparada: null,
          });
          return null;
        } catch (error: unknown) {
          return mensajeDeError(error, manejadorErrores);
        } finally {
          patchState(store, { procesando: false });
        }
      },
    };
  }),
);

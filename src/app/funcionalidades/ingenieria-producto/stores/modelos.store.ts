import { computed, inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { CAMPOS_FILTRO_MODELO, MAXIMO_FILTROS_MODELO } from '../constantes/ingenieria-producto.constantes';
import { CampoFiltroModelo, ICampoFiltroDisponible, IFiltroModelo } from '../modelos/filtro-modelo.interface';
import { EstadoRevisionModelo, IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import { cumpleFiltros, valoresDisponibles, valoresFiltroModelo } from '../utilidades/filtros-modelo.utilidades';
import { CatalogosIngenieriaStore } from './catalogos-ingenieria.store';

export type FiltroEstatusModelo = 'todos' | 'activos' | 'inactivos';

type EstadoModelos = {
  modelos: IModelo[];
  cargando: boolean;
  cargado: boolean;
  error: string | null;
  busqueda: string;
  filtroRevision: EstadoRevisionModelo | null;
  filtroEstatus: FiltroEstatusModelo;
  filtrosAdicionales: IFiltroModelo[];
};

const estadoInicial: EstadoModelos = {
  modelos: [],
  cargando: false,
  cargado: false,
  error: null,
  busqueda: '',
  filtroRevision: null,
  filtroEstatus: 'todos',
  filtrosAdicionales: [],
};

export const ModelosStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ modelos }, catalogos = inject(CatalogosIngenieriaStore)) => ({
    valoresPorModelo: computed(() => {
      const contexto = { registros: catalogos.registros(), hormas: catalogos.hormas(), corridas: catalogos.corridas(), piezas: catalogos.piezas(), materiales: catalogos.materiales() };
      return new Map(modelos().map((modelo) => [modelo.id, valoresFiltroModelo(modelo, contexto)]));
    }),
  })),
  withComputed(({ modelos, busqueda, filtroRevision, filtroEstatus, filtrosAdicionales, valoresPorModelo }) => ({
    camposDisponibles: computed<ICampoFiltroDisponible[]>(() => {
      const usados = new Set(filtrosAdicionales().map((filtro) => filtro.campo));
      const valores = [...valoresPorModelo().values()];
      return CAMPOS_FILTRO_MODELO
        .filter((campo) => !usados.has(campo.campo))
        .map((campo) => ({ ...campo, valores: valoresDisponibles(valores, campo.campo) }))
        .filter((campo) => campo.valores.length > 0);
    }),
    puedeAgregarFiltro: computed(() => filtrosAdicionales().length < MAXIMO_FILTROS_MODELO),
    modelosFiltrados: computed(() => {
      const texto = busqueda().trim().toLowerCase();
      const filtros = filtrosAdicionales();
      return modelos().filter((modelo) =>
        (!texto || modelo.codigo.toLowerCase().includes(texto) || modelo.descripcion.toLowerCase().includes(texto))
        && (!filtroRevision() || modelo.estadoRevision === filtroRevision())
        && (filtroEstatus() === 'todos' || modelo.activo === (filtroEstatus() === 'activos'))
        && (!filtros.length || cumpleFiltros(valoresPorModelo().get(modelo.id)!, filtros)),
      );
    }),
    conteoPorRevision: computed(() => {
      const conteo: Record<EstadoRevisionModelo, number> = { 'en-edicion': 0, 'en-revision': 0, autorizado: 0 };
      for (const modelo of modelos()) {
        conteo[modelo.estadoRevision]++;
      }
      return conteo;
    }),
    hayFiltros: computed(() => Boolean(busqueda().trim()) || filtroRevision() !== null || filtroEstatus() !== 'todos' || filtrosAdicionales().length > 0),
  })),
  withMethods((store, modelosServicio = inject(ModelosServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
    async listar(): Promise<void> {
      patchState(store, { cargando: true, error: null });
      try {
        patchState(store, { modelos: await modelosServicio.listar(), cargado: true });
      } catch (error: unknown) {
        patchState(store, { error: mensajeDeError(error, manejadorErrores) });
      } finally {
        patchState(store, { cargando: false });
      }
    },
    buscar(busqueda: string): void {
      patchState(store, { busqueda });
    },
    filtrarPorRevision(filtroRevision: EstadoRevisionModelo | null): void {
      patchState(store, { filtroRevision: store.filtroRevision() === filtroRevision ? null : filtroRevision });
    },
    filtrarPorEstatus(filtroEstatus: FiltroEstatusModelo): void {
      patchState(store, { filtroEstatus });
    },
    limpiarFiltros(): void {
      patchState(store, { busqueda: '', filtroRevision: null, filtroEstatus: 'todos', filtrosAdicionales: [] });
    },
    agregarFiltro(filtro: IFiltroModelo): void {
      const actuales = store.filtrosAdicionales().filter((item) => item.campo !== filtro.campo);
      if (actuales.length >= MAXIMO_FILTROS_MODELO) {
        return;
      }
      patchState(store, { filtrosAdicionales: [...actuales, filtro] });
    },
    quitarFiltro(campo: CampoFiltroModelo): void {
      patchState(store, { filtrosAdicionales: store.filtrosAdicionales().filter((filtro) => filtro.campo !== campo) });
    },
  })),
);

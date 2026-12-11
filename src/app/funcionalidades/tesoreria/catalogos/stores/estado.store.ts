import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IActualizarEstado, ICrearEstado, IEstadoRegistro, IEstadoSelector } from "../modelos/estado.interface";
import { EstadoServicio } from "../servicios/estado.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type EstadoState = {
    estados: IEstadoRegistro[];
    estadosSelector: IEstadoSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): EstadoState => ({
    estados: [],
    estadosSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const EstadoStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(EstadoServicio)) => ({
        async crear(datos: ICrearEstado): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                const id = await servicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(id: number, datos: IActualizarEstado): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.actualizar(id, datos);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
            patchState(store, { cargando: true, pagina, registros });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await servicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    estados: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(paisId?: number): Promise<void> {
            try {
                const respuesta = await servicio.obtenerParaSelector(paisId, CONTEXTO_SIN_CARGA);
                patchState(store, { estadosSelector: respuesta ?? [] });
            } catch {
                patchState(store, { estadosSelector: [] });
            }
        },
        limpiarSelector(): void {
            patchState(store, { estadosSelector: [] });
        },
        async eliminar(id: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.eliminar(id);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
);

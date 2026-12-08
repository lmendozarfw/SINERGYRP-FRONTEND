import { IDatosPaginacion } from "@nucleo/interfaces";
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { ManejadorErroresServicio } from "@nucleo/servicios";
import { IActualizarUnidadNegocio, ICrearUnidadNegocio, IUnidadNegocioRegistro } from "../modelos/unidad-negocio.interface";
import { UnidadNegocioServicio } from "../servicios/unidad-negocio.servicio";

type UnidadNegocioState = {
    unidades: IUnidadNegocioRegistro[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): UnidadNegocioState => ({
    unidades: [],
    cargando: false,
    error: null,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const UnidadNegocioStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((
        store,
        servicio = inject(UnidadNegocioServicio),
        manejadorErrores = inject(ManejadorErroresServicio)
    ) => ({
        async crear(datos: ICrearUnidadNegocio): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const id = await servicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(id: number, datos: IActualizarUnidadNegocio): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await servicio.actualizar(id, datos);
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await servicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    unidades: elementos ?? [],
                    pagina,
                    registros,
                    cargando: false
                });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        },
        async eliminar(id: number): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await servicio.eliminar(id);
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        }
    }))
);

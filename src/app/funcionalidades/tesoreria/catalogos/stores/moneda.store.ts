import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { IActualizarMoneda, ICrearMoneda, IMoneda } from "../modelos/moneda.interface";
import { inject } from "@angular/core";
import { MonedaServicio } from "../servicios/moneda.servicio";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { ManejadorErroresServicio } from "@nucleo/servicios/manejador-errores.servicio";

type MonedaState = {
    monedas: IMoneda[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
}

const estadoInicial = (): MonedaState => ({
    monedas: [],
    cargando: false,
    error: null,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const MonedaStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, monedaServicio = inject(MonedaServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
        async crear(datos: ICrearMoneda): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const id = await monedaServicio.crear(datos);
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
        async actualizar(idMoneda: number, datos: IActualizarMoneda): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await monedaServicio.actualizar(idMoneda, datos);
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
            patchState(store, { cargando: true, error: null, pagina, registros });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await monedaServicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    monedas: elementos ?? [],
                    cargando: false
                });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        async eliminar(idMoneda: number): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await monedaServicio.eliminar(idMoneda);
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
)

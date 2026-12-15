import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { IActualizarMoneda, ICrearMoneda, IMoneda, IMonedaSelector } from "../modelos/moneda.interface";
import { inject } from "@angular/core";
import { MonedaServicio } from "../servicios/moneda.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";
import { IDatosPaginacion } from "@nucleo/interfaces";

type MonedaState = {
    monedas: IMoneda[];
    monedasSelector: IMonedaSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
}

const estadoInicial = (): MonedaState => ({
    monedas: [],
    monedasSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const MonedaStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, monedaServicio = inject(MonedaServicio)) => ({
        async crear(datos: ICrearMoneda): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                const id = await monedaServicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(idMoneda: number, datos: IActualizarMoneda): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await monedaServicio.actualizar(idMoneda, datos);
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
                } = await monedaServicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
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
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const respuesta = await monedaServicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
                patchState(store, { monedasSelector: respuesta ?? [] });
            } catch {
                patchState(store, { monedasSelector: [] });
            }
        },
        async eliminar(idMoneda: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await monedaServicio.eliminar(idMoneda);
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
)

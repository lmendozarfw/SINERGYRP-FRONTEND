import { IDatosPaginacion } from "@nucleo/interfaces";
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IActualizarEmisorFiscal, ICrearEmisorFiscal, IEmisorFiscalRegistro } from "../modelos/emisor-fiscal.interface";
import { EmisorFiscalServicio } from "../servicios/emisor-fiscal.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type EmisorFiscalState = {
    emisores: IEmisorFiscalRegistro[];
    ultimoIdCreado?: number;
    cargando: boolean;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): EmisorFiscalState => ({
    emisores: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const EmisorFiscalStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(EmisorFiscalServicio)) => ({
        async crear(datos: ICrearEmisorFiscal): Promise<boolean> {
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
        async actualizar(id: number, datos: IActualizarEmisorFiscal): Promise<boolean> {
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
            patchState(store, { cargando: true });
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
                    emisores: elementos ?? [],
                    pagina,
                    registros,
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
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
        }
    }))
);

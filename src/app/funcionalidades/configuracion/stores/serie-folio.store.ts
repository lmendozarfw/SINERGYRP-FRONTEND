import { inject } from "@angular/core";
import { IActualizarSerieFolio, ICrearSerieFolio, ISerieFolio, ISerieFolioRegistro, ISerieFolioSelector } from "@funcionalidades/tesoreria/cxc/modelos/serie-folio-documento.interface"
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { SerieFolioServicio } from "../servicios/serie-folio.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type SerieFolioState = {
    series: ISerieFolioRegistro[],
    seriesSelector: ISerieFolioSelector[];
    ultimoIdCreado: number | null;
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): SerieFolioState => ({
    series: [],
    seriesSelector: [],
    ultimoIdCreado: null,
    cargando: false,
    pagina: 1,
    registros: 10,
    paginacion: null
});

export const SerieFolioStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(SerieFolioServicio)) => ({
        async crear(datos: ICrearSerieFolio): Promise<boolean> {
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
        async actualizar(id: number, datos: IActualizarSerieFolio): Promise<boolean> {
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
                    series: elementos ?? [],
                    pagina,
                    registros,
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            const respuesta = await servicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
            patchState(store, { seriesSelector: respuesta });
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
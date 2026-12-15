import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IRegimenFiscalSat, IRegimenFiscalSatSelector } from "../modelos/regimen-fiscal-sat.interface";
import { RegimenFiscalSatServicio } from "../servicios/regimen-fiscal-sat.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type Estado = {
    items: IRegimenFiscalSat[];
    itemsSelector: IRegimenFiscalSatSelector[]; 
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): Estado => ({
    items: [],
    itemsSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const RegimenFiscalSatStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(RegimenFiscalSatServicio)) => ({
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
                    items: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const elementos = await servicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
                patchState(store, {
                    itemsSelector: elementos ?? [],
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
);

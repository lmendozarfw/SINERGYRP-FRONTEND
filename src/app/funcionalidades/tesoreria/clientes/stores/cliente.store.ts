import { IDatosPaginacion } from "@nucleo/interfaces";
import { IClienteRegistro, IClienteSeccionGeneral, IClienteSelector, IClienteTabla } from "../modelos"
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { ClienteServicio } from "../servicios";

type ClienteState = {
    clientes: IClienteTabla[];
    clientesSelector: IClienteSelector[];
    clienteSeleccionado: IClienteRegistro | null;
    ultimoIdCreado: number | undefined;
    cargando: boolean;
    filter: Record<string, string | number | boolean> | undefined;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
}

const estadoInicial = (): ClienteState => ({
    clientes: [],
    clientesSelector: [],
    clienteSeleccionado: null,
    cargando: false,
    pagina: 1,
    registros: 10,
    paginacion: null,
    ultimoIdCreado: undefined,
    filter: undefined
});

export const ClienteStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, clienteServicio = inject(ClienteServicio)) => ({
        async crear(datos: IClienteSeccionGeneral): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                const id = await clienteServicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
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
                } = await clienteServicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    clientes: elementos ?? [],
                    cargando: false
                });
                console.log({clientes: store.clientes()})
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerPorId(id: number): Promise<IClienteRegistro | null> {
            patchState(store, { cargando: true, clienteSeleccionado: null });
            try {
                const cliente = await clienteServicio.obtenerPorId(id);
                patchState(store, { clienteSeleccionado: cliente ?? null, cargando: false });
                return cliente ?? null;
            } catch {
                patchState(store, { clienteSeleccionado: null, cargando: false });
                return null;
            }
        },
        async eliminar(id: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await clienteServicio.eliminar(id);
                await this.listar();
                return true;
            } catch {
                patchState(store, { cargando: false });
                return false;
            }
        },
        limpiarSeleccion(): void {
            patchState(store, { clienteSeleccionado: null });
        },
    }))
);
import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { IDatosPaginacion } from '@nucleo/interfaces';
import { CONTEXTO_SIN_CARGA } from '@nucleo/interceptores/cargando.contexto';
import { ISesionUsuario } from '../modelos/sesion-usuario.interface';
import { SesionUsuarioServicio } from '../servicios/sesion-usuario.servicio';

type SesionUsuarioState = {
    sesiones: ISesionUsuario[];
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): SesionUsuarioState => ({
    sesiones: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const SesionUsuarioStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(SesionUsuarioServicio)) => ({
        async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
            patchState(store, { cargando: true, pagina, registros });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await servicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
                patchState(store, {
                    sesiones: elementos ?? [],
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async revocar(id: string): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.revocar(id);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async revocarVarios(ids: string[]): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.revocarVarios(ids);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async revocarTodasPorUsuario(idUsuario?: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.revocarTodasPorUsuario(idUsuario);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async revocarTodas(excluyeUsuarioejecutor: boolean = false): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await servicio.revocarTodas(excluyeUsuarioejecutor);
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

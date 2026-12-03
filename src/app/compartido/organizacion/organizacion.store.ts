import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { IOrganizacion, IOrganizacionSelector } from "./organizacion.interface"
import { inject } from "@angular/core";
import { OrganizacionServicio } from "./organizacion.servicio";

type OrganizacionState = {
    organizaciones: IOrganizacion[];
    organizacionesSelector: IOrganizacionSelector[];
    organizacionesPorUsuario: IOrganizacionSelector[];
    cargando: boolean;
    error: string | null;
}

const estadoInicial: OrganizacionState = {
    organizaciones: [],
    organizacionesSelector: [],
    organizacionesPorUsuario: [],
    cargando: false,
    error: null
};

export const OrganizacionStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial),
    withMethods((store, organizacionServicio = inject(OrganizacionServicio)) => ({
        async obtenerParaSelector(): Promise<void> {
            try {
                const respuesta = await organizacionServicio.obtenerParaSelector();
                patchState(store, (estado) => ({...estado, organizacionesSelector: respuesta}));
            } catch (e) {
                patchState(store, (estado) => ({...estado, error: "Error al cargar el selector de organizaciones."}));
            }
        },
        async obtenerPorUsuario(): Promise<void> {
            try {
                const respeusta = await organizacionServicio.obtenerPorUsuario();
                patchState(store, (estado) => ({...estado, organizacionesPorUsuario: respeusta}));
            } catch (e) {
                patchState(store, (estado) => ({...estado, error: "Error al cargar las organizaciones del usuario."}));
            }
        }
    }))
);
import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { IConfiguracionCxc, IGuardarConfiguracionCxc } from '../modelos/configuracion-cxc.interface';
import { ConfiguracionCxcServicio } from '../servicios/configuracion-cxc.servicio';

type Estado = {
    configuracion: IConfiguracionCxc | null;
    cargando: boolean;
    guardando: boolean;
};

export const ConfiguracionCxcStore = signalStore(
    { providedIn: 'root' },
    withState<Estado>({ configuracion: null, cargando: false, guardando: false }),
    withMethods((store, servicio = inject(ConfiguracionCxcServicio)) => ({
        async cargar(): Promise<void> {
            patchState(store, { cargando: true });
            try {
                const configuracion = await servicio.obtener();
                patchState(store, { configuracion, cargando: false });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async guardar(datos: IGuardarConfiguracionCxc): Promise<boolean> {
            patchState(store, { guardando: true });
            try {
                const configuracion = await servicio.guardar(datos);
                patchState(store, { configuracion, guardando: false });
                return true;
            } catch {
                patchState(store, { guardando: false });
                return false;
            }
        }
    }))
);

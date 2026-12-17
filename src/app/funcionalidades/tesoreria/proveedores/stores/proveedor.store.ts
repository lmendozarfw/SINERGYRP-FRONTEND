import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { IGuardarProveedor, IProveedorDetalle, IProveedorLista, ProveedorServicio } from '../servicios/proveedor.servicio';

const cabecera = (p: IProveedorDetalle): IGuardarProveedor => ({
    codigo: p.codigo, rfc: p.rfc, razonSocial: p.razonSocial, nombreComercial: p.nombreComercial,
    tipoPersona: p.tipoPersona, identificadorFiscalExtranjero: p.identificadorFiscalExtranjero,
    regimenFiscalId: p.regimenFiscalId, cuentaContable: p.cuentaContable, diasCredito: p.diasCredito,
    limiteCredito: p.limiteCredito, monedaPredeterminadaId: p.monedaPredeterminadaId,
    formaPagoPredeterminadaId: p.formaPagoPredeterminadaId, metodoPagoPredeterminadoId: p.metodoPagoPredeterminadoId,
    esPagoContrarrecibo: p.esPagoContrarrecibo, observaciones: p.observaciones
});

export const ProveedorStore = signalStore(
    { providedIn: 'root' },
    withState({ lista: [] as IProveedorLista[], detalle: null as IProveedorDetalle | null, cargando: false }),
    withMethods((store, servicio = inject(ProveedorServicio)) => ({
        async listar(): Promise<void> {
            patchState(store, { cargando: true });
            try { patchState(store, { lista: await servicio.listar(), cargando: false }); }
            catch { patchState(store, { cargando: false }); }
        },
        async abrir(id: number): Promise<void> {
            patchState(store, { detalle: await servicio.obtener(id) });
        },
        async crear(datos: IGuardarProveedor): Promise<number | null> {
            try {
                const creado = await servicio.crear(datos);
                await this.listar();
                return creado.id;
            } catch { return null; }
        },
        async eliminar(id: number): Promise<boolean> {
            try { await servicio.eliminar(id); await this.listar(); return true; }
            catch { return false; }
        },
        async guardarCabecera(cambios: Partial<IGuardarProveedor>): Promise<boolean> {
            const actual = store.detalle();
            if (!actual) return false;
            try {
                patchState(store, { detalle: await servicio.actualizar(actual.id, { ...cabecera(actual), ...cambios }) });
                return true;
            } catch { return false; }
        },
        async relacion(accion: Promise<unknown>): Promise<boolean> {
            const actual = store.detalle();
            if (!actual) return false;
            try {
                await accion;
                patchState(store, { detalle: await servicio.obtener(actual.id) });
                return true;
            } catch { return false; }
        }
    }))
);

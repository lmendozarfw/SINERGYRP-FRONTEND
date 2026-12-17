import { Component, computed, inject, signal } from "@angular/core";
import { ApiServicio, AvisosServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { ProveedorServicio } from "../../../../servicios/proveedor.servicio";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { DatePipe } from '@angular/common';
import { FieldTree, form, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { Drawer } from "primeng/drawer";
import { PIcon } from "@primeicons/angular";
import { IUnidadNegocioProveedor, PROVEEDOR_UNIDAD_NEGOCIO_VACIO } from "../../../../modelos/unidad-negocio-proveedor.interface";
import { FormularioUnidadNegocioProveedorComponente } from "../formulario-unidad-negocio-proveedor/formulario-unidad-negocio-proveedor.componente";

interface IUnidadNegocioProveedorItem extends IUnidadNegocioProveedor { id: number; }

@Component({
    selector: 'app-unidades-negocio-proveedor',
    templateUrl: './unidades-negocio-proveedor.componente.html',
    imports: [DatePipe, ButtonDirective, Drawer, FormularioUnidadNegocioProveedorComponente, PIcon]
})
export class UnidadesNegocioProveedorComponente {
    private readonly store = inject(ProveedorStore);
    private readonly servicio = inject(ProveedorServicio);
    private readonly avisos = inject(AvisosServicio);
    readonly opcionesUnidadNegocio = signal<{ label: string; value: number }[]>([]);

    protected readonly formulario: FieldTree<IUnidadNegocioProveedor> = this.crearFormulario();
    protected readonly unidades = computed<IUnidadNegocioProveedorItem[]>(() => (this.store.detalle()?.unidadesNegocio ?? []).map(vinculo => ({
        id: vinculo.id, idProveedor: this.store.detalle()?.id ?? null, idUnidadNegocio: vinculo.unidadNegocioId, esPrincipal: vinculo.esPrincipal,
        fechaInicio: vinculo.fechaInicio ? new Date(`${vinculo.fechaInicio}T00:00:00`) : null,
        fechaFin: vinculo.fechaFin ? new Date(`${vinculo.fechaFin}T00:00:00`) : null
    })));

    constructor() {
        void firstValueFrom(inject(ApiServicio).get<{ id: number; nombre: string }[]>('unidades-negocio/selector'))
            .then(opciones => this.opcionesUnidadNegocio.set(opciones.map(opcion => ({ value: opcion.id, label: opcion.nombre }))))
            .catch(() => undefined);
    }
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar unidad de negocio' : 'Nueva unidad de negocio');

    readonly tieneInformacionPendiente = computed(() => {
        const f = this.formulario();
        return f.dirty() || (f.touched() && f.invalid());
    });

    abrirNuevo(): void {
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
        this.drawerVisible.set(true);
    }

    editar(unidad: IUnidadNegocioProveedorItem): void {
        this.editandoId.set(unidad.id);
        this.formulario().reset({ ...unidad });
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const proveedorId = this.store.detalle()?.id;
        const valores = this.obtenerValores(this.formulario);
        if (!proveedorId || !valores.idUnidadNegocio) return;
        const fecha = (valor: Date | null) => valor ? valor.toISOString().slice(0, 10) : null;
        const id = this.editandoId();
        const guardado = id
            ? await this.store.relacion(this.servicio.actualizarUnidad(proveedorId, id, { esPrincipal: valores.esPrincipal, fechaInicio: fecha(valores.fechaInicio), fechaFin: fecha(valores.fechaFin) }))
            : await this.store.relacion(this.servicio.crearUnidad(proveedorId, { unidadNegocioId: valores.idUnidadNegocio, esPrincipal: valores.esPrincipal, fechaInicio: fecha(valores.fechaInicio), fechaFin: fecha(valores.fechaFin) }));
        if (!guardado) return;
        this.avisos.exito('Unidad guardada');
        this.cerrarDrawer();
    }

    async eliminar(unidad: IUnidadNegocioProveedorItem): Promise<void> {
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        if (await this.store.relacion(this.servicio.eliminarUnidad(proveedorId, unidad.id))) this.avisos.exito('Unidad eliminada');
    }

    obtenerNombreUnidad(idUnidadNegocio: number | null): string {
        return this.opcionesUnidadNegocio().find(o => o.value === idUnidadNegocio)?.label ?? 'Sin unidad';
    }

    private crearFormulario(): FieldTree<IUnidadNegocioProveedor> {
        const modelo = signal<IUnidadNegocioProveedor>({ ...PROVEEDOR_UNIDAD_NEGOCIO_VACIO });
        return form(modelo, (campo) => {
            required(campo.idUnidadNegocio, { message: 'Selecciona una unidad de negocio.' });
            required(campo.fechaInicio, { message: 'La fecha de inicio es obligatoria.' });
        });
    }

    private obtenerValores(formulario: FieldTree<IUnidadNegocioProveedor>): IUnidadNegocioProveedor {
        const idUnidadNegocio = formulario.idUnidadNegocio().value();
        return {
            idProveedor: null,
            idUnidadNegocio: typeof idUnidadNegocio === 'number' ? idUnidadNegocio : null,
            esPrincipal: formulario.esPrincipal().value() === true,
            fechaInicio: this.normalizarFecha(formulario.fechaInicio().value()),
            fechaFin: this.normalizarFecha(formulario.fechaFin().value())
        };
    }

    private normalizarFecha(valor: unknown): Date | null {
        if (!valor) return null;
        if (valor instanceof Date) return valor;
        const fecha = new Date(String(valor));
        return Number.isNaN(fecha.getTime()) ? null : fecha;
    }

    private reiniciarFormulario(formulario: FieldTree<IUnidadNegocioProveedor>): void {
        formulario().reset({ ...PROVEEDOR_UNIDAD_NEGOCIO_VACIO });
    }
}

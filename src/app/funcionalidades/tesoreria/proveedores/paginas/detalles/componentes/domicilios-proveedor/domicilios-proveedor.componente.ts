import { Component, computed, inject, signal } from "@angular/core";
import { AvisosServicio } from "@nucleo/servicios";
import { ProveedorServicio } from "../../../../servicios/proveedor.servicio";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { FieldTree, form, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { Drawer } from "primeng/drawer";
import { PIcon } from "@primeicons/angular";
import { DOMICILIO_PROVEEDOR_VACIO, IDomicilioProveedor } from "../../../../modelos/domicilio-proveedor.interface";
import { DOM_FORM_VACIO, FormularioDomicilioProveedorComponente, IDomicilioProveedorForm } from "../formulario-domicilio-proveedor/formulario-domicilio-proveedor.componente";

interface IDomicilioProveedorItem extends IDomicilioProveedor { id: number; }

@Component({
    selector: 'app-domicilios-proveedor',
    templateUrl: './domicilios-proveedor.componente.html',
    imports: [ButtonDirective, Drawer, FormularioDomicilioProveedorComponente, PIcon]
})
export class DomiciliosProveedorComponente {
    private readonly store = inject(ProveedorStore);
    private readonly servicio = inject(ProveedorServicio);
    private readonly avisos = inject(AvisosServicio);
    protected readonly formulario: FieldTree<IDomicilioProveedorForm> = this.crearFormulario();
    protected readonly domicilios = computed<IDomicilioProveedorItem[]>(() => (this.store.detalle()?.domicilios ?? []).map(domicilio => ({
        id: domicilio.id, idProveedor: this.store.detalle()?.id ?? null, tipoDomicilio: domicilio.tipoDomicilio, alias: domicilio.alias,
        nombreReceptor: null, calle: domicilio.calle, numeroExterior: domicilio.numeroExterior, numeroInterior: domicilio.numeroInterior,
        colonia: domicilio.colonia, codigoPostal: domicilio.codigoPostal, localidad: domicilio.localidad, idMunicipio: domicilio.municipioId,
        telefono: domicilio.telefono, referencias: domicilio.referencias, esPrincipal: domicilio.esPrincipal, activo: domicilio.activo
    })));
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar domicilio' : 'Nuevo domicilio');

    readonly tieneInformacionPendiente = computed(() => { const f = this.formulario(); return f.dirty() || (f.touched() && f.invalid()); });

    abrirNuevo(): void { this.editandoId.set(null); this.reiniciarFormulario(this.formulario); this.drawerVisible.set(true); }
    editar(item: IDomicilioProveedorItem): void { this.editandoId.set(item.id); this.formulario().reset(this.aForm(item)); this.drawerVisible.set(true); }
    cerrarDrawer(): void { this.drawerVisible.set(false); this.editandoId.set(null); this.reiniciarFormulario(this.formulario); }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        const valores = this.obtenerValores(this.formulario);
        if (!valores.idMunicipio) return;
        const cuerpo = {
            tipoDomicilio: valores.tipoDomicilio, alias: valores.alias, calle: valores.calle ?? '', numeroExterior: valores.numeroExterior ?? '',
            numeroInterior: valores.numeroInterior, colonia: valores.colonia ?? '', codigoPostal: valores.codigoPostal ?? '', localidad: valores.localidad ?? '',
            municipioId: valores.idMunicipio, telefono: valores.telefono, referencias: valores.referencias, esPrincipal: valores.esPrincipal
        };
        const id = this.editandoId();
        const guardado = await this.store.relacion(id ? this.servicio.actualizarDomicilio(proveedorId, id, cuerpo) : this.servicio.crearDomicilio(proveedorId, cuerpo));
        if (!guardado) return;
        this.avisos.exito('Domicilio guardado');
        this.cerrarDrawer();
    }

    async eliminar(item: IDomicilioProveedorItem): Promise<void> {
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        if (await this.store.relacion(this.servicio.eliminarDomicilio(proveedorId, item.id))) this.avisos.exito('Domicilio eliminado');
    }

    obtenerDireccion(item: IDomicilioProveedorItem): string {
        const partes = [item.calle, item.numeroExterior, item.numeroInterior ? `Int. ${item.numeroInterior}` : null].filter(Boolean);
        return partes.length ? partes.join(' ') : 'Sin dirección';
    }

    obtenerUbicacion(item: IDomicilioProveedorItem): string {
        return [item.colonia, item.codigoPostal ? `CP ${item.codigoPostal}` : null, item.localidad].filter(Boolean).join(' · ');
    }

    private crearFormulario(): FieldTree<IDomicilioProveedorForm> {
        const modelo = signal<IDomicilioProveedorForm>({ ...DOM_FORM_VACIO });
        return form(modelo, (campo) => { required(campo.tipoDomicilio, { message: 'El tipo de domicilio es obligatorio.' }); });
    }

    private obtenerValores(formulario: FieldTree<IDomicilioProveedorForm>): IDomicilioProveedor {
        const txt = (v: unknown) => { const s = String(v ?? '').trim(); return s || null; };
        const municipio = Number(formulario.municipioId().value());
        return { idProveedor: null, tipoDomicilio: String(formulario.tipoDomicilio().value() ?? '').trim(), alias: txt(formulario.alias().value()), nombreReceptor: txt(formulario.nombreReceptor().value()), calle: txt(formulario.calle().value()), numeroExterior: txt(formulario.numeroExterior().value()), numeroInterior: txt(formulario.numeroInterior().value()), colonia: txt(formulario.colonia().value()), codigoPostal: txt(formulario.codigoPostal().value()), localidad: txt(formulario.localidad().value()), idMunicipio: Number.isFinite(municipio) && municipio > 0 ? municipio : null, telefono: txt(formulario.telefono().value()), referencias: txt(formulario.referencias().value()), esPrincipal: formulario.esPrincipal().value() === true, activo: formulario.activo().value() === true };
    }

    private aForm(d?: IDomicilioProveedor): IDomicilioProveedorForm {
        const b = { ...DOMICILIO_PROVEEDOR_VACIO, ...d };
        return { tipoDomicilio: b.tipoDomicilio ?? '', alias: b.alias ?? '', nombreReceptor: b.nombreReceptor ?? '', calle: b.calle ?? '', numeroExterior: b.numeroExterior ?? '', numeroInterior: b.numeroInterior ?? '', colonia: b.colonia ?? '', codigoPostal: b.codigoPostal ?? '', localidad: b.localidad ?? '', municipioId: b.idMunicipio, telefono: b.telefono ?? '', referencias: b.referencias ?? '', esPrincipal: b.esPrincipal, activo: b.activo };
    }

    private reiniciarFormulario(formulario: FieldTree<IDomicilioProveedorForm>): void { formulario().reset({ ...DOM_FORM_VACIO }); }
}

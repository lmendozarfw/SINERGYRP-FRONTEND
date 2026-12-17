import { Component, computed, inject, signal } from "@angular/core";
import { AvisosServicio } from "@nucleo/servicios";
import { ProveedorServicio } from "../../../../servicios/proveedor.servicio";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { FieldTree, form, pattern, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { Drawer } from "primeng/drawer";
import { PIcon } from "@primeicons/angular";
import { CONTACTO_PROVEEDOR_VACIO, IContactoProveedor } from "../../../../modelos/contacto-proveedor.interface";
import { CONTACTO_FORM_VACIO, FormularioContactoProveedorComponente, IContactoProveedorForm } from "../formulario-contacto-proveedor/formulario-contacto-proveedor.componente";

interface IContactoProveedorItem extends IContactoProveedor { id: number; }

@Component({
    selector: 'app-contactos-proveedor',
    templateUrl: './contactos-proveedor.componente.html',
    imports: [ButtonDirective, Drawer, FormularioContactoProveedorComponente, PIcon]
})
export class ContactosProveedorComponente {
    private readonly store = inject(ProveedorStore);
    private readonly servicio = inject(ProveedorServicio);
    private readonly avisos = inject(AvisosServicio);
    protected readonly formulario: FieldTree<IContactoProveedorForm> = this.crearFormulario();
    protected readonly contactos = computed(() => (this.store.detalle()?.contactos ?? []).map(contacto => ({
        id: contacto.id, idProveedor: this.store.detalle()?.id ?? null, nombre: contacto.nombre, puesto: contacto.puesto,
        tipoContacto: contacto.tipoContacto, telefono: contacto.telefono, email: contacto.email, esPrincipal: contacto.esPrincipal, activo: contacto.activo
    })));
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar contacto' : 'Nuevo contacto');

    readonly tieneInformacionPendiente = computed(() => { const f = this.formulario(); return f.dirty() || (f.touched() && f.invalid()); });

    abrirNuevo(): void { this.editandoId.set(null); this.reiniciarFormulario(this.formulario); this.drawerVisible.set(true); }
    editar(item: IContactoProveedorItem): void { this.editandoId.set(item.id); this.formulario().reset(this.aForm(item)); this.drawerVisible.set(true); }
    cerrarDrawer(): void { this.drawerVisible.set(false); this.editandoId.set(null); this.reiniciarFormulario(this.formulario); }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        const valores = this.obtenerValores(this.formulario);
        const cuerpo = { nombre: valores.nombre, puesto: valores.puesto, tipoContacto: valores.tipoContacto, telefono: valores.telefono, email: valores.email, esPrincipal: valores.esPrincipal };
        const id = this.editandoId();
        const guardado = await this.store.relacion(id ? this.servicio.actualizarContacto(proveedorId, id, cuerpo) : this.servicio.crearContacto(proveedorId, cuerpo));
        if (!guardado) return;
        this.avisos.exito('Contacto guardado');
        this.cerrarDrawer();
    }

    async eliminar(item: IContactoProveedorItem): Promise<void> {
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        if (await this.store.relacion(this.servicio.eliminarContacto(proveedorId, item.id))) this.avisos.exito('Contacto eliminado');
    }

    private crearFormulario(): FieldTree<IContactoProveedorForm> {
        const modelo = signal<IContactoProveedorForm>({ ...CONTACTO_FORM_VACIO });
        return form(modelo, (campo) => {
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            pattern(campo.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, { when: ({ value }) => !!String(value() ?? '').trim(), message: 'Ingresa un correo válido.' });
        });
    }

    private obtenerValores(formulario: FieldTree<IContactoProveedorForm>): IContactoProveedor {
        const txt = (v: unknown) => { const s = String(v ?? '').trim(); return s || null; };
        return { idProveedor: null, nombre: String(formulario.nombre().value() ?? '').trim(), puesto: txt(formulario.puesto().value()), tipoContacto: txt(formulario.tipoContacto().value()), telefono: txt(formulario.telefono().value()), email: txt(formulario.email().value()), esPrincipal: formulario.esPrincipal().value() === true, activo: formulario.activo().value() === true };
    }

    private aForm(c?: IContactoProveedor): IContactoProveedorForm {
        const b = { ...CONTACTO_PROVEEDOR_VACIO, ...c };
        return { nombre: b.nombre ?? '', puesto: b.puesto ?? '', tipoContacto: b.tipoContacto ?? '', telefono: b.telefono ?? '', email: b.email ?? '', esPrincipal: b.esPrincipal, activo: b.activo };
    }

    private reiniciarFormulario(formulario: FieldTree<IContactoProveedorForm>): void { formulario().reset({ ...CONTACTO_FORM_VACIO }); }
}

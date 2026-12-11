import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FieldTree, form, required } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { PIcon } from '@primeicons/angular';
import { IClienteDomicilio } from '../../../../modelos/cliente.interface';
import {
    DOM_FORM_VACIO,
    FormularioDomicilioClienteComponente,
    IDomicilioClienteForm,
} from '../formulario-domicilio-cliente/formulario-domicilio-cliente.componente';
import { ClienteStore } from '@funcionalidades/tesoreria/clientes/stores';
import { PaisStore } from '@funcionalidades/tesoreria/catalogos/stores/pais.store';
import { EstadoStore } from '@funcionalidades/tesoreria/catalogos/stores/estado.store';
import { MunicipioStore } from '@funcionalidades/tesoreria/catalogos/stores/municipio.store';
import { DialogoConfirmacionServicio } from '@compartido/componentes';

@Component({
    selector: 'app-domicilios-cliente',
    templateUrl: './domicilios-cliente.componente.html',
    imports: [ButtonDirective, Drawer, FormularioDomicilioClienteComponente, PIcon],
})
export class DomiciliosClienteComponente implements OnInit {
    protected readonly store = inject(ClienteStore);
    private readonly paisStore = inject(PaisStore);
    private readonly estadoStore = inject(EstadoStore);
    private readonly municipioStore = inject(MunicipioStore);
    private readonly confirmacionServicio = inject(DialogoConfirmacionServicio);

    private readonly formularioModel = signal<IDomicilioClienteForm>({ ...DOM_FORM_VACIO });
    protected readonly formulario = form(this.formularioModel, (campo) => {
        required(campo.tipoDomicilio, { message: 'El tipo de domicilio es obligatorio.' });
    });
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => (this.editandoId() ? 'Editar domicilio' : 'Nuevo domicilio'));

    readonly domicilios = computed(() => this.store.clienteSeleccionado()?.domicilios ?? []);
    readonly paisesSelector = this.paisStore.paisesSelector;
    readonly estadosSelector = this.estadoStore.estadosSelector;
    readonly municipiosSelector = this.municipioStore.municipiosSelector;
    readonly tieneInformacionPendiente = computed(() => {
        const f = this.formulario();
        return (f.touched() && f.invalid());
    });

    async ngOnInit(): Promise<void> {
        await this.paisStore.obtenerParaSelector();
    }

    async abrirNuevo(): Promise<void> {
        this.editandoId.set(null);
        this.formularioModel.set({ ...DOM_FORM_VACIO });
        this.estadoStore.limpiarSelector();
        this.municipioStore.limpiarSelector();
        this.drawerVisible.set(true);
    }

    async editar(item: IClienteDomicilio): Promise<void> {
        this.editandoId.set(item.id);
        this.formularioModel.set(this.aForm(item));
        if (item.paisId) {
            await this.estadoStore.obtenerParaSelector(item.paisId);
        } else {
            this.estadoStore.limpiarSelector();
        }
        if (item.estadoId) {
            await this.municipioStore.obtenerParaSelector(item.estadoId);
        } else {
            this.municipioStore.limpiarSelector();
        }
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.formulario().reset({...DOM_FORM_VACIO});
    }

    async onPaisChange(paisId: number | null): Promise<void> {
        const modelo = this.formularioModel();
        this.formularioModel.set({ ...modelo, estadoId: null, municipioId: null });
        this.municipioStore.limpiarSelector();
        if (paisId) {
            await this.estadoStore.obtenerParaSelector(paisId);
        } else {
            this.estadoStore.limpiarSelector();
        }
    }

    async onEstadoChange(estadoId: number | null): Promise<void> {
        const modelo = this.formularioModel();
        this.formularioModel.set({ ...modelo, municipioId: null });
        if (estadoId) {
            await this.municipioStore.obtenerParaSelector(estadoId);
        } else {
            this.municipioStore.limpiarSelector();
        }
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const clienteId = this.store.clienteSeleccionado()?.id;
        if (!clienteId) return;

        const valores = this.obtenerValores(this.formulario);
        const id = this.editandoId();
        if (id) {
            await this.store.actualizarDomicilio(clienteId, id, valores);
        } else {
            await this.store.crearDomicilio(clienteId, valores);
        }
        this.cerrarDrawer();
    }

    async eliminar(item: IClienteDomicilio): Promise<void> {
        this.confirmacionServicio.mostrar({
            titulo: '¿Eliminar domicilio del cliente?',
            mensaje: `Esta acción eliminará a "${item.alias}". ¿Deseas continuar?`,
            textoAceptar: 'Eliminar',
            textoCancelar: 'Cancelar',
            alConfirmar: async () => {
                const clienteId = this.store.clienteSeleccionado()?.id;
                if (!clienteId) return;
                await this.store.eliminarDomicilio(clienteId, item.id);
            }
        });
    }

    obtenerDireccion(item: IClienteDomicilio): string {
        const partes = [item.calle, item.numeroExterior, item.numeroInterior ? `Int. ${item.numeroInterior}` : null].filter(Boolean);
        return partes.length ? partes.join(' ') : 'Sin dirección';
    }

    obtenerUbicacion(item: IClienteDomicilio): string {
        return [item.colonia, item.codigoPostal ? `CP ${item.codigoPostal}` : null].filter(Boolean).join(' · ');
    }

    private crearFormulario(): FieldTree<IDomicilioClienteForm> {
        return this.formulario;
    }

    private obtenerValores(formulario: FieldTree<IDomicilioClienteForm>) {
        const txt = (v: unknown) => {
            const s = String(v ?? '').trim();
            return s || null;
        };
        const req = (v: unknown) => String(v ?? '').trim();
        const toNum = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
        return {
            tipoDomicilio: req(formulario.tipoDomicilio().value()),
            calle: req(formulario.calle().value()),
            numeroExterior: req(formulario.numeroExterior().value()),
            colonia: req(formulario.colonia().value()),
            codigoPostal: req(formulario.codigoPostal().value()),
            paisId: toNum(formulario.paisId().value()),
            estadoId: toNum(formulario.estadoId().value()),
            municipioId: toNum(formulario.municipioId().value()),
            alias: txt(formulario.alias().value()),
            nombreReceptor: txt(formulario.nombreReceptor().value()),
            numeroInterior: txt(formulario.numeroInterior().value()),
            telefono: txt(formulario.telefono().value()),
            referencias: txt(formulario.referencias().value()),
            esPrincipal: formulario.esPrincipal().value() === true,
        };
    }

    private aForm(d: IClienteDomicilio): IDomicilioClienteForm {
        return {
            tipoDomicilio: d.tipoDomicilio ?? '',
            alias: d.alias ?? '',
            nombreReceptor: d.nombreReceptor ?? '',
            calle: d.calle ?? '',
            numeroExterior: d.numeroExterior ?? '',
            numeroInterior: d.numeroInterior ?? '',
            colonia: d.colonia ?? '',
            codigoPostal: d.codigoPostal ?? '',
            paisId: d.paisId ?? null,
            estadoId: d.estadoId ?? null,
            municipioId: d.municipioId ?? null,
            telefono: d.telefono ?? '',
            referencias: d.referencias ?? '',
            esPrincipal: d.esPrincipal ?? false,
        };
    }

    private reiniciarFormulario(formulario: FieldTree<IDomicilioClienteForm>): void {
        this.formularioModel.set({ ...DOM_FORM_VACIO });
    }
}



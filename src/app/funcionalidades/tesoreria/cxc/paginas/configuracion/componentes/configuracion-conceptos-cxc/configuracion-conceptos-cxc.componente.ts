import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FieldTree, FormField, form, maxLength, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { BarraAccionesMasivasComponente, CopiarTextoComponente, DialogoConfirmacionServicio, EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { AvisosServicio } from '@nucleo/servicios';
import {
    CONCEPTO_MOVIMIENTO_CXC_FORMULARIO_VACIO,
    IConceptoMovimientoCxc,
    IConceptoMovimientoCxcFormulario,
    IGuardarConceptoMovimientoCxc,
    NaturalezaConceptoCxc,
    TipoConceptoCxc
} from '@funcionalidades/tesoreria/cxc/modelos/concepto-movimiento-cxc.interface';
import { ConceptoMovimientoCxcStore } from '@funcionalidades/tesoreria/cxc/stores/concepto-movimiento-cxc.store';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Drawer } from 'primeng/drawer';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';

@Component({
    selector: 'app-configuracion-conceptos-cxc',
    templateUrl: './configuracion-conceptos-cxc.componente.html',
    imports: [
        BarraAccionesMasivasComponente, ButtonDirective, Checkbox, CopiarTextoComponente, Drawer,
        EtiquetaFormularioComponente, FormField, FormsModule, IconField, InputIcon, InputText,
        MensajeAyudaErrorComponente, PIcon, Select, TableModule, Tag
    ]
})
export class ConfiguracionConceptosCxcComponente {
    private readonly dialogo = inject(DialogoConfirmacionServicio);
    private readonly avisos = inject(AvisosServicio);
    protected readonly store = inject(ConceptoMovimientoCxcStore);

    readonly tipos = [
        { etiqueta: 'Factura de venta', valor: 'FacturaVenta' },
        { etiqueta: 'Nota de cargo a cliente', valor: 'NotaCargoCliente' },
        { etiqueta: 'Nota de cargo a proveedor', valor: 'NotaCargoProveedor' },
        { etiqueta: 'Nota de crédito', valor: 'NotaCredito' },
        { etiqueta: 'Cobro', valor: 'Cobro' }
    ];
    readonly naturalezas = [
        { etiqueta: 'Cargo', valor: 'Cargo' },
        { etiqueta: 'Abono', valor: 'Abono' }
    ];
    readonly estatus = [
        { etiqueta: 'Activo', valor: true },
        { etiqueta: 'Inactivo', valor: false }
    ];

    protected readonly formulario = this.crearFormulario();
    protected readonly busqueda = signal('');
    protected readonly filtroTipo = signal<TipoConceptoCxc | null>(null);
    protected readonly filtroNaturaleza = signal<NaturalezaConceptoCxc | null>(null);
    protected readonly filtroActivo = signal<boolean | null>(null);
    protected readonly seleccion = signal<IConceptoMovimientoCxc[]>([]);
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar concepto de movimiento' : 'Nuevo concepto de movimiento');

    protected readonly conceptosFiltrados = computed(() => {
        const texto = this.busqueda().trim().toLowerCase();
        const tipo = this.filtroTipo();
        const naturaleza = this.filtroNaturaleza();
        const activo = this.filtroActivo();
        return this.store.conceptos().filter(concepto => {
            const coincide = !texto || [concepto.codigo, concepto.nombre, concepto.descripcion, concepto.cuentaContable]
                .some(valor => (valor ?? '').toLowerCase().includes(texto));
            return coincide && (!tipo || concepto.tipo === tipo) && (!naturaleza || concepto.naturaleza === naturaleza) && (activo === null || concepto.activo === activo);
        });
    });

    protected readonly codigoDuplicado = computed(() => {
        const codigo = String(this.formulario.codigo().value() ?? '').trim().toUpperCase();
        return !!codigo && this.store.conceptos().some(concepto => concepto.codigo.toUpperCase() === codigo && concepto.id !== this.editandoId());
    });

    constructor() {
        void this.store.listar();
    }

    abrirNuevo(): void {
        this.editandoId.set(null);
        this.formulario().reset({ ...CONCEPTO_MOVIMIENTO_CXC_FORMULARIO_VACIO });
        this.drawerVisible.set(true);
    }

    editar(concepto?: IConceptoMovimientoCxc): void {
        if (!concepto) return;
        this.editandoId.set(concepto.id);
        this.formulario().reset({
            codigo: concepto.codigo,
            nombre: concepto.nombre,
            descripcion: concepto.descripcion ?? '',
            tipo: concepto.tipo,
            naturaleza: concepto.naturaleza,
            afectaSaldoCliente: concepto.afectaSaldoCliente,
            afectaSaldoProveedor: concepto.afectaSaldoProveedor,
            generaComplementoPago: concepto.generaComplementoPago,
            requiereDocumentoOrigen: concepto.requiereDocumentoOrigen,
            cuentaContable: concepto.cuentaContable ?? '',
            activo: concepto.activo
        });
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.formulario().reset({ ...CONCEPTO_MOVIMIENTO_CXC_FORMULARIO_VACIO });
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid() || this.codigoDuplicado()) return;
        const id = this.editandoId();
        const guardado = await this.store.guardar(id, this.valores());
        if (!guardado) return;
        this.avisos.exito(id === null ? 'Concepto creado' : 'Concepto actualizado');
        this.cerrarDrawer();
    }

    eliminar(concepto: IConceptoMovimientoCxc): void {
        this.dialogo.mostrar({
            titulo: 'Eliminar concepto',
            mensaje: `¿Eliminar el concepto ${concepto.codigo}?`,
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            alConfirmar: () => { void this.confirmarEliminar([concepto.id]); }
        });
    }

    eliminarSeleccion(): void {
        const ids = this.seleccion().map(item => item.id);
        this.dialogo.mostrar({
            titulo: 'Eliminar conceptos',
            mensaje: `¿Eliminar los ${ids.length} conceptos seleccionados?`,
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            alConfirmar: () => { void this.confirmarEliminar(ids); }
        });
    }

    limpiarSeleccion(): void {
        this.seleccion.set([]);
    }

    limpiarFiltros(): void {
        this.busqueda.set('');
        this.filtroTipo.set(null);
        this.filtroNaturaleza.set(null);
        this.filtroActivo.set(null);
    }

    etiquetaTipo(valor: string): string {
        return this.tipos.find(opcion => opcion.valor === valor)?.etiqueta ?? valor;
    }

    private async confirmarEliminar(ids: number[]): Promise<void> {
        const eliminado = await this.store.eliminar(ids);
        this.limpiarSeleccion();
        if (eliminado) this.avisos.exito(ids.length === 1 ? 'Concepto eliminado' : 'Conceptos eliminados');
    }

    private valores(): IGuardarConceptoMovimientoCxc {
        const valor = this.formulario().value();
        const tipo = valor.tipo as TipoConceptoCxc;
        const cargo = tipo === 'FacturaVenta' || tipo === 'NotaCargoCliente' || tipo === 'NotaCargoProveedor';
        const proveedor = tipo === 'NotaCargoProveedor';
        const cobro = tipo === 'Cobro';
        return {
            codigo: valor.codigo.trim().toUpperCase(),
            nombre: valor.nombre.trim(),
            descripcion: valor.descripcion.trim() || null,
            tipo,
            naturaleza: cargo ? 'Cargo' : 'Abono',
            afectaSaldoCliente: proveedor ? valor.afectaSaldoCliente : true,
            afectaSaldoProveedor: proveedor ? true : valor.afectaSaldoProveedor,
            generaComplementoPago: cobro ? true : valor.generaComplementoPago,
            requiereDocumentoOrigen: cobro ? true : valor.requiereDocumentoOrigen,
            cuentaContable: valor.cuentaContable.trim() || null,
            activo: valor.activo
        };
    }

    private crearFormulario(): FieldTree<IConceptoMovimientoCxcFormulario> {
        const modelo = signal<IConceptoMovimientoCxcFormulario>({ ...CONCEPTO_MOVIMIENTO_CXC_FORMULARIO_VACIO });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            maxLength(campo.codigo, 20, { message: 'Usa máximo 20 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            maxLength(campo.nombre, 120, { message: 'Usa máximo 120 caracteres.' });
            maxLength(campo.descripcion, 300, { message: 'Usa máximo 300 caracteres.' });
            required(campo.tipo, { message: 'El tipo es obligatorio.' });
            required(campo.naturaleza, { message: 'La naturaleza es obligatoria.' });
            maxLength(campo.cuentaContable, 20, { message: 'Usa máximo 20 caracteres.' });
        });
    }
}

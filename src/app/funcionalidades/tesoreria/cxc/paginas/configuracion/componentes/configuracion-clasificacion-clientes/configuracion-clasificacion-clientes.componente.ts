import { Component, computed, inject, Injector, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import {
    CLASIFICACION_CLIENTE_VACIO,
    IFilaClasificacionCliente,
    IFilaVistaClasificacionCliente,
    IClasificacionCliente
} from "@funcionalidades/tesoreria/clientes/modelos/clasificacion-cliente.interface";
import { CatalogoVacioComponente } from "@funcionalidades/tesoreria/catalogos/componentes/catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { AvisosServicio } from "@nucleo/servicios";
import { ClasificacionClienteServicio } from "@funcionalidades/tesoreria/cxc/servicios/clasificacion-cliente.servicio";

@Component({
    selector: 'app-configuracion-clasificacion-clientes',
    templateUrl: './configuracion-clasificacion-clientes.componente.html',
    imports: [
        ButtonDirective,
        CatalogoVacioComponente,
        CellEditor,
        EditableColumn,
        FormField,
        InputText,
        MensajeAyudaErrorComponente,
        PIcon,
        Select,
        Table,
        Tag
    ]
})
export class ConfiguracionClasificacionClientesComponente {
    readonly titulo = 'Clasificación de clientes';
    readonly estatus = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    private readonly injector = inject(Injector);
    private readonly avisos = inject(AvisosServicio);
    private readonly servicio = inject(ClasificacionClienteServicio);

    protected readonly formulario: FieldTree<IClasificacionCliente> = this.crearFormulario();
    protected readonly clasificaciones = signal<IFilaClasificacionCliente[]>([]);

    constructor() { void this.cargar(); }
    protected readonly filas = computed<IFilaVistaClasificacionCliente[]>(() => [
        {
            ...CLASIFICACION_CLIENTE_VACIO,
            id: 0,
            formulario: this.formulario,
            esNueva: true
        },
        ...this.clasificaciones().map(clasificacion => ({ ...clasificacion, esNueva: false }))
    ]);

    async guardarClasificacion(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const valores = this.obtenerValores(this.formulario);
        try {
            const creada = await this.servicio.crear({ codigo: valores.codigo, descripcion: valores.descripcion });
            if (!valores.activo) await this.servicio.actualizar(creada.id, valores);
            this.reiniciarFormulario(this.formulario);
            await this.cargar();
            this.avisos.exito('Clasificación guardada');
        } catch { /* el interceptor muestra el error */ }
    }

    async guardarCambios(clasificacion: IFilaClasificacionCliente): Promise<void> {
        clasificacion.formulario().markAsTouched();
        if (clasificacion.formulario().invalid()) return;
        try {
            await this.servicio.actualizar(clasificacion.id, this.obtenerValores(clasificacion.formulario));
            await this.cargar();
            this.avisos.exito('Clasificación actualizada');
        } catch { /* el interceptor muestra el error */ }
    }

    async eliminarClasificacion(clasificacion: IFilaClasificacionCliente): Promise<void> {
        try {
            await this.servicio.eliminar(clasificacion.id);
            await this.cargar();
            this.avisos.exito('Clasificación eliminada');
        } catch { /* el interceptor muestra el error */ }
    }

    private async cargar(): Promise<void> {
        const lista = await this.servicio.listar().catch(() => []);
        this.clasificaciones.set(lista.map(item => this.crearFila(item.id, item)));
    }

    private crearFormulario(clasificacion?: IClasificacionCliente): FieldTree<IClasificacionCliente> {
        const modelo = signal<IClasificacionCliente>({ ...CLASIFICACION_CLIENTE_VACIO, ...clasificacion });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 caracteres.' });
            maxLength(campo.codigo, 30, { message: 'Usa máximo 30 caracteres.' });
            pattern(campo.codigo, /^[A-Za-z0-9_-]+$/, { message: 'Solo letras, números, guiones o guiones bajos.' });
            required(campo.descripcion, { message: 'La descripción es obligatoria.' });
            minLength(campo.descripcion, 2, { message: 'Escribe al menos 2 caracteres.' });
            maxLength(campo.descripcion, 150, { message: 'Usa máximo 150 caracteres.' });
        }, { injector: this.injector });
    }

    private crearFila(id: number, clasificacion: IClasificacionCliente): IFilaClasificacionCliente {
        return {
            ...clasificacion,
            id,
            formulario: this.crearFormulario(clasificacion)
        };
    }

    private obtenerValores(formulario: FieldTree<IClasificacionCliente>): IClasificacionCliente {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            descripcion: String(formulario.descripcion().value() ?? '').trim(),
            activo: formulario.activo().value() === true
        };
    }

    private reiniciarFormulario(formulario: FieldTree<IClasificacionCliente>): void {
        formulario().reset({ ...CLASIFICACION_CLIENTE_VACIO });
    }
}

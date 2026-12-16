import { Component, computed, effect, inject, signal, untracked } from "@angular/core";
import { AvisosServicio } from "@nucleo/servicios";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { FieldTree, FormField, form, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { DatePicker } from "primeng/datepicker";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from "@compartido/componentes";
import { IOpcionSelector } from "@compartido/interfaces/selector.interface";

interface IDatosGeneralesProveedorForm {
    codigo: string;
    estadoProveedor: string;
    nombreRazonSocial: string;
    nombreComercial: string;
    tipoPersona: string;
    rfc: string;
    identificadorFiscalExtranjero: string;
    fechaAlta: Date | null;
}

const DATOS_GENERALES_VACIO: IDatosGeneralesProveedorForm = {
    codigo: '',
    estadoProveedor: '',
    nombreRazonSocial: '',
    nombreComercial: '',
    tipoPersona: '',
    rfc: '',
    identificadorFiscalExtranjero: '',
    fechaAlta: null
};

@Component({
    selector: 'app-datos-generales-proveedor',
    templateUrl: './datos-generales-proveedor.componente.html',
    imports: [ButtonDirective, DatePicker, EtiquetaFormularioComponente, FormField, InputText, MensajeAyudaErrorComponente, Select]
})
export class DatosGeneralesProveedorComponente {
    readonly opcionesTipoPersona: IOpcionSelector[] = [
        { etiqueta: 'Física', valor: 'Fisica' },
        { etiqueta: 'Moral', valor: 'Moral' },
        { etiqueta: 'Extranjero', valor: 'Extranjero' }
    ];
    readonly opcionesEstado: IOpcionSelector[] = [
        { etiqueta: 'Activo', valor: 'Activo' },
        { etiqueta: 'En revisión', valor: 'En revisión' },
        { etiqueta: 'Inactivo', valor: 'Inactivo' }
    ];

    private readonly store = inject(ProveedorStore);
    private readonly avisos = inject(AvisosServicio);
    protected readonly formulario: FieldTree<IDatosGeneralesProveedorForm> = this.crearFormulario();

    constructor() {
        effect(() => {
            const proveedor = this.store.detalle();
            if (!proveedor || untracked(() => this.formulario().dirty())) return;
            untracked(() => this.formulario().reset({
                codigo: proveedor.codigo,
                estadoProveedor: proveedor.activo ? 'Activo' : 'Inactivo',
                nombreRazonSocial: proveedor.razonSocial,
                nombreComercial: proveedor.nombreComercial ?? '',
                tipoPersona: proveedor.tipoPersona ?? '',
                rfc: proveedor.rfc ?? '',
                identificadorFiscalExtranjero: proveedor.identificadorFiscalExtranjero ?? '',
                fechaAlta: proveedor.fechaAlta ? new Date(`${proveedor.fechaAlta}T00:00:00`) : null
            }));
        });
    }

    readonly tieneInformacionPendiente = computed(() => {
        const estado = this.formulario();
        return estado.invalid() || estado.dirty();
    });

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const valores = this.obtenerValores();
        const guardado = await this.store.guardarCabecera({
            codigo: valores.codigo.toUpperCase(),
            razonSocial: valores.nombreRazonSocial,
            nombreComercial: valores.nombreComercial || null,
            tipoPersona: valores.tipoPersona || null,
            rfc: valores.rfc || null,
            identificadorFiscalExtranjero: valores.identificadorFiscalExtranjero || null
        });
        if (!guardado) return;
        this.formulario().reset(valores);
        this.avisos.exito('Datos generales guardados');
    }

    private crearFormulario(): FieldTree<IDatosGeneralesProveedorForm> {
        const modelo = signal<IDatosGeneralesProveedorForm>({ ...DATOS_GENERALES_VACIO });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            required(campo.estadoProveedor, { message: 'Selecciona un estado.' });
            required(campo.nombreRazonSocial, { message: 'El nombre o razón social es obligatorio.' });
            minLength(campo.nombreRazonSocial, 2, { message: 'Escribe al menos 2 caracteres.' });
            required(campo.tipoPersona, { message: 'Selecciona un tipo de persona.' });
            required(campo.rfc, { message: 'El RFC es obligatorio.' });
            pattern(campo.rfc, /^[A-Za-zÑ&]{3,4}\d{6}[A-Za-z0-9]{3}$/, { message: 'Ingresa un RFC válido.' });
            maxLength(campo.rfc, 13, { message: 'El RFC debe tener máximo 13 caracteres.' });
        });
    }

    private obtenerValores(): IDatosGeneralesProveedorForm {
        return {
            codigo: String(this.formulario.codigo().value() ?? '').trim(),
            estadoProveedor: String(this.formulario.estadoProveedor().value() ?? ''),
            nombreRazonSocial: String(this.formulario.nombreRazonSocial().value() ?? '').trim(),
            nombreComercial: String(this.formulario.nombreComercial().value() ?? '').trim(),
            tipoPersona: String(this.formulario.tipoPersona().value() ?? ''),
            rfc: String(this.formulario.rfc().value() ?? '').trim().toUpperCase(),
            identificadorFiscalExtranjero: String(this.formulario.identificadorFiscalExtranjero().value() ?? '').trim(),
            fechaAlta: this.formulario.fechaAlta().value() ?? null
        };
    }
}

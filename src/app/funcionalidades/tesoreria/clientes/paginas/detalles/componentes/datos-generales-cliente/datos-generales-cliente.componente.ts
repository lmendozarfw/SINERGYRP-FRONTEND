import { Component, computed, inject, output, signal } from "@angular/core";
import { FieldTree, FormField, form, pattern, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente } from "@compartido/componentes";
import { TIPO_PERSONA } from "@funcionalidades/tesoreria/cxc/enums";
import { CLIENTE_SECCION_GENERAL_VACIA, IClienteSeccionGeneral } from "@funcionalidades/tesoreria/clientes/modelos";
import { EXPRESION_REGULAR_RFC } from "@compartido/constantes";
import { ClienteStore } from "@funcionalidades/tesoreria/clientes/stores";
import { InputHacerMayusculas } from "@compartido/directivas";
import { MensajeCargaServicio } from "@compartido/componentes/mensaje-carga/mensaje-carga.servicio";

@Component({
    selector: 'app-datos-generales-cliente',
    templateUrl: './datos-generales-cliente.componente.html',
    imports: [
        ButtonDirective,
        EtiquetaFormularioComponente,
        FormField,
        InputText,
        MensajeAyudaErrorComponente,
        Select,
        InputHacerMayusculas
    ]
})
export class DatosGeneralesClienteComponente {
    readonly opcionesTipoPersona = [...TIPO_PERSONA];
    protected readonly store = inject(ClienteStore);
    protected readonly formulario: FieldTree<IClienteSeccionGeneral> = this.crearFormulario();
    protected readonly isla = inject(IslaNotificacionesServicio);
    creado = output<number>();
    readonly tieneInformacionPendiente = computed(() => {
        const estado = this.formulario();
        console.log({invalid: estado.invalid(), dirty: estado.dirty()});
        return estado.invalid() && estado.dirty();
    });

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const exito = await this.store.crear(this.obtenerValores());
        if (exito) {
            this.isla.exito('Operación exitosa', 'Cliente registrado correctamente, ya puedes agrega información adicional.');
            const idCreado = this.store.ultimoIdCreado();
            if (idCreado != undefined) {
                this.creado.emit(idCreado);
            }
        }
    }

    private crearFormulario(): FieldTree<IClienteSeccionGeneral> {
        const modelo = signal<IClienteSeccionGeneral>({ ...CLIENTE_SECCION_GENERAL_VACIA });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            required(campo.razonSocial, { message: 'El nombre o razón social es obligatorio.' });
            required(campo.nombreComercial, { message: 'El nombre comercial es obligatorio.' });
            required(campo.tipoPersona, { message: 'Selecciona un tipo de persona.' });
            required(campo.rfc, { message: 'El RFC es obligatorio.' });
            pattern(campo.rfc, EXPRESION_REGULAR_RFC, { message: 'Ingresa un RFC válido.' });
        });
    }

    private obtenerValores(): IClienteSeccionGeneral {
        return {
            codigo: String(this.formulario.codigo().value() ?? '').trim(),
            razonSocial: String(this.formulario.razonSocial().value() ?? '').trim(),
            nombreComercial: String(this.formulario.nombreComercial().value() ?? '').trim(),
            tipoPersona: this.formulario.tipoPersona().value(),
            rfc: String(this.formulario.rfc().value() ?? '').trim().toUpperCase(),
            identificadorFiscalExtranjero: String(this.formulario.identificadorFiscalExtranjero().value() ?? '').trim()
        };
    }
}


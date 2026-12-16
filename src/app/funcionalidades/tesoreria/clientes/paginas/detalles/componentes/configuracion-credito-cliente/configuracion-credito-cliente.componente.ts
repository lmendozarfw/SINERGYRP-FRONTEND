import { Component, computed, inject, signal } from "@angular/core";
import { FieldTree, FormField, form, min } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { InputNumber } from "primeng/inputnumber";
import { Select } from "primeng/select";
import { Textarea } from "primeng/textarea";
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from "@compartido/componentes";
import { IOpcionSelector } from "@compartido/interfaces/selector.interface";
import { FormaPagoSatStore } from "@funcionalidades/tesoreria/catalogos/stores/forma-pago-sat.store";
import { MetodoPagoSatStore } from "@funcionalidades/tesoreria/catalogos/stores/metodo-pago-sat.store";

interface IConfiguracionCreditoClienteForm {
    idFormaPagoPredeterminada: string;
    idMetodoPagoPredeterminado: string;
    limiteCredito: number | null;
    diasCredito: number | null;
    observaciones: string;
}

const CONFIGURACION_CREDITO_VACIO: IConfiguracionCreditoClienteForm = {
    idFormaPagoPredeterminada: '',
    idMetodoPagoPredeterminado: '',
    limiteCredito: null,
    diasCredito: null,
    observaciones: ''
};

@Component({
    selector: 'app-configuracion-credito-cliente',
    templateUrl: './configuracion-credito-cliente.componente.html',
    imports: [ButtonDirective, EtiquetaFormularioComponente, FormField, InputNumber, MensajeAyudaErrorComponente, Select, Textarea]
})
export class ConfiguracionCreditoClienteComponente {
    protected readonly formaPagoStore = inject(FormaPagoSatStore);
    protected readonly metodoPagoStore = inject(MetodoPagoSatStore);

    protected readonly formulario: FieldTree<IConfiguracionCreditoClienteForm> = this.crearFormulario();
    readonly tieneInformacionPendiente = computed(() => {
        const estado = this.formulario();
        return estado.invalid() || estado.dirty();
    });

    guardar(): void {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        this.formulario().reset(this.obtenerValores());
    }

    private crearFormulario(): FieldTree<IConfiguracionCreditoClienteForm> {
        const modelo = signal<IConfiguracionCreditoClienteForm>({ ...CONFIGURACION_CREDITO_VACIO });
        return form(modelo, (campo) => {
            min(campo.limiteCredito, 0, { message: 'El límite de crédito no puede ser negativo.' });
            min(campo.diasCredito, 0, { message: 'Los días de crédito no pueden ser negativos.' });
        });
    }

    private obtenerValores(): IConfiguracionCreditoClienteForm {
        return {
            idFormaPagoPredeterminada: String(this.formulario.idFormaPagoPredeterminada().value() ?? ''),
            idMetodoPagoPredeterminado: String(this.formulario.idMetodoPagoPredeterminado().value() ?? ''),
            limiteCredito: this.aNumero(this.formulario.limiteCredito().value()),
            diasCredito: this.aNumero(this.formulario.diasCredito().value()),
            observaciones: String(this.formulario.observaciones().value() ?? '').trim()
        };
    }

    private aNumero(valor: unknown): number | null {
        if (valor === null || valor === undefined || valor === '') return null;
        const numero = Number(valor);
        return Number.isNaN(numero) ? null : numero;
    }
}

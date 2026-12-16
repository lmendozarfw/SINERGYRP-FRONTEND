import { Component, computed, effect, inject, signal, untracked } from "@angular/core";
import { ApiServicio, AvisosServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IMoneda } from "@funcionalidades/tesoreria/catalogos/modelos/moneda.interface";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { FieldTree, FormField, form, min } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { InputNumber } from "primeng/inputnumber";
import { Select } from "primeng/select";
import { Textarea } from "primeng/textarea";
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from "@compartido/componentes";
interface IConfiguracionCreditoProveedorForm {
    idMonedaPredeterminada: number | null;
    idFormaPagoPredeterminada: number | null;
    idMetodoPagoPredeterminado: number | null;
    limiteCredito: number | null;
    diasCredito: number | null;
    esPagoContrarecibo: boolean;
    observaciones: string;
}

const CONFIGURACION_CREDITO_VACIO: IConfiguracionCreditoProveedorForm = {
    idMonedaPredeterminada: null,
    idFormaPagoPredeterminada: null,
    idMetodoPagoPredeterminado: null,
    limiteCredito: null,
    diasCredito: null,
    esPagoContrarecibo: false,
    observaciones: ''
};

@Component({
    selector: 'app-configuracion-credito-proveedor',
    templateUrl: './configuracion-credito-proveedor.componente.html',
    imports: [ButtonDirective, EtiquetaFormularioComponente, FormField, InputNumber, MensajeAyudaErrorComponente, Select, Textarea]
})
export class ConfiguracionCreditoProveedorComponente {
    private readonly store = inject(ProveedorStore);
    private readonly avisos = inject(AvisosServicio);
    private readonly api = inject(ApiServicio);
    readonly opcionesMoneda = signal<{ etiqueta: string; valor: number }[]>([]);
    readonly opcionesFormaPago = signal<{ etiqueta: string; valor: number }[]>([]);
    readonly opcionesMetodoPago = signal<{ etiqueta: string; valor: number }[]>([]);
    readonly opcionesContrarecibo = [
        { etiqueta: 'Sí', valor: true },
        { etiqueta: 'No', valor: false }
    ];

    protected readonly formulario: FieldTree<IConfiguracionCreditoProveedorForm> = this.crearFormulario();

    constructor() {
        void this.cargarCatalogos();
        effect(() => {
            const proveedor = this.store.detalle();
            if (!proveedor || untracked(() => this.formulario().dirty())) return;
            untracked(() => this.formulario().reset({
                idMonedaPredeterminada: proveedor.monedaPredeterminadaId,
                idFormaPagoPredeterminada: proveedor.formaPagoPredeterminadaId,
                idMetodoPagoPredeterminado: proveedor.metodoPagoPredeterminadoId,
                limiteCredito: proveedor.limiteCredito,
                diasCredito: proveedor.diasCredito,
                esPagoContrarecibo: proveedor.esPagoContrarrecibo,
                observaciones: proveedor.observaciones ?? ''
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
            monedaPredeterminadaId: valores.idMonedaPredeterminada,
            formaPagoPredeterminadaId: valores.idFormaPagoPredeterminada,
            metodoPagoPredeterminadoId: valores.idMetodoPagoPredeterminado,
            limiteCredito: valores.limiteCredito,
            diasCredito: valores.diasCredito ?? 0,
            esPagoContrarrecibo: valores.esPagoContrarecibo,
            observaciones: valores.observaciones || null
        });
        if (!guardado) return;
        this.formulario().reset(valores);
        this.avisos.exito('Crédito guardado');
    }

    private crearFormulario(): FieldTree<IConfiguracionCreditoProveedorForm> {
        const modelo = signal<IConfiguracionCreditoProveedorForm>({ ...CONFIGURACION_CREDITO_VACIO });
        return form(modelo, (campo) => {
            min(campo.limiteCredito, 0, { message: 'El límite de crédito no puede ser negativo.' });
            min(campo.diasCredito, 0, { message: 'Los días de crédito no pueden ser negativos.' });
        });
    }

    private obtenerValores(): IConfiguracionCreditoProveedorForm {
        return {
            idMonedaPredeterminada: this.aNumero(this.formulario.idMonedaPredeterminada().value()),
            idFormaPagoPredeterminada: this.aNumero(this.formulario.idFormaPagoPredeterminada().value()),
            idMetodoPagoPredeterminado: this.aNumero(this.formulario.idMetodoPagoPredeterminado().value()),
            limiteCredito: this.aNumero(this.formulario.limiteCredito().value()),
            diasCredito: this.aNumero(this.formulario.diasCredito().value()),
            esPagoContrarecibo: Boolean(this.formulario.esPagoContrarecibo().value()),
            observaciones: String(this.formulario.observaciones().value() ?? '').trim()
        };
    }

    private async cargarCatalogos(): Promise<void> {
        const [formas, metodos, monedas] = await Promise.all([
            firstValueFrom(this.api.get<{ id: number; codigo: string; descripcion: string }[]>('catalogos-sat/formas-pago/selector')).catch(() => []),
            firstValueFrom(this.api.get<{ id: number; codigo: string; descripcion: string }[]>('catalogos-sat/metodos-pago/selector')).catch(() => []),
            firstValueFrom(this.api.get<IPaginacion<IMoneda>>('monedas', { pagina: 1, registros: 100 })).catch(() => null)
        ]);
        const opcion = (item: { id: number; codigo: string; descripcion: string }) => ({ valor: item.id, etiqueta: `${item.codigo} · ${item.descripcion}` });
        this.opcionesFormaPago.set(formas.map(opcion));
        this.opcionesMetodoPago.set(metodos.map(opcion));
        this.opcionesMoneda.set((monedas?.elementos ?? []).filter(moneda => moneda.activo && moneda.id != null).map(moneda => ({ valor: moneda.id!, etiqueta: moneda.codigo })));
    }

    private aNumero(valor: unknown): number | null {
        if (valor === null || valor === undefined || valor === '') return null;
        const numero = Number(valor);
        return Number.isNaN(numero) ? null : numero;
    }
}

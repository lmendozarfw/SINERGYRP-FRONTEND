import { Component, inject, signal } from '@angular/core';
import { FieldTree, FormField, form, max, maxLength, min, validate } from '@angular/forms/signals';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente, TarjetaComponente } from '@compartido/componentes';
import { AvisosServicio } from '@nucleo/servicios';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import {
    CONFIGURACION_CXC_VACIA,
    IConfiguracionCxc,
    IGuardarConfiguracionCxc
} from '@funcionalidades/tesoreria/cxc/modelos/configuracion-cxc.interface';
import { ConfiguracionCxcServicio, IOpcionCatalogo } from '@funcionalidades/tesoreria/cxc/servicios/configuracion-cxc.servicio';
import { ConfiguracionCxcStore } from '@funcionalidades/tesoreria/cxc/stores/configuracion-cxc.store';

interface IOpcion {
    etiqueta: string;
    valor: number;
}

@Component({
    selector: 'app-configuracion-general-cxc',
    templateUrl: './configuracion-generales-cxc.componente.html',
    imports: [
        ButtonDirective,
        Checkbox,
        EtiquetaFormularioComponente,
        FormField,
        InputNumber,
        InputText,
        MensajeAyudaErrorComponente,
        Select,
        TarjetaComponente
    ]
})
export class ConfiguracionGeneralCxcComponente {
    private readonly servicio = inject(ConfiguracionCxcServicio);
    private readonly avisos = inject(AvisosServicio);
    protected readonly store = inject(ConfiguracionCxcStore);

    protected readonly opcionesMoneda = signal<IOpcion[]>([]);
    protected readonly opcionesFormaPago = signal<IOpcion[]>([]);
    protected readonly opcionesMetodoPago = signal<IOpcion[]>([]);
    protected readonly opcionesUsoCfdi = signal<IOpcion[]>([]);
    protected readonly formulario = this.crearFormulario();

    constructor() {
        void this.iniciar();
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid() || this.store.guardando()) return;

        const guardado = await this.store.guardar(this.valores());
        if (!guardado) return;

        const configuracion = this.store.configuracion();
        if (configuracion) this.formulario().reset(this.aFormulario(configuracion));
        this.avisos.exito('Configuración guardada', 'Las reglas de cuentas por cobrar quedaron actualizadas.');
    }

    private async iniciar(): Promise<void> {
        const [monedas, formas, metodos, usos] = await Promise.all([
            this.servicio.monedas().catch(() => []),
            this.servicio.catalogoSat('formas-pago').catch(() => [] as IOpcionCatalogo[]),
            this.servicio.catalogoSat('metodos-pago').catch(() => [] as IOpcionCatalogo[]),
            this.servicio.catalogoSat('usos-cfdi').catch(() => [] as IOpcionCatalogo[]),
            this.store.cargar()
        ]);

        this.opcionesMoneda.set(monedas.filter(moneda => moneda.id != null).map(moneda => ({
            valor: moneda.id!,
            etiqueta: `${moneda.codigo} · ${moneda.nombre}`
        })));
        this.opcionesFormaPago.set(formas.map(opcion => ({ valor: opcion.id, etiqueta: `${opcion.codigo} · ${opcion.descripcion}` })));
        this.opcionesMetodoPago.set(metodos.map(opcion => ({ valor: opcion.id, etiqueta: `${opcion.codigo} · ${opcion.descripcion}` })));
        this.opcionesUsoCfdi.set(usos.map(opcion => ({ valor: opcion.id, etiqueta: `${opcion.codigo} · ${opcion.descripcion}` })));

        const configuracion = this.store.configuracion();
        if (configuracion) this.formulario().reset(this.aFormulario(configuracion));
    }

    private valores(): IGuardarConfiguracionCxc {
        const valor = this.formulario().value();
        return {
            diasCreditoPredeterminado: valor.diasCreditoPredeterminado,
            limiteCreditoPredeterminado: valor.limiteCreditoPredeterminado,
            monedaId: valor.monedaId,
            formaPagoSatId: valor.formaPagoSatId,
            metodoPagoSatId: valor.metodoPagoSatId,
            usoCfdiSatId: valor.usoCfdiSatId,
            cuentaContableClientes: this.texto(valor.cuentaContableClientes),
            cuentaContableIngresos: this.texto(valor.cuentaContableIngresos),
            cuentaContableBancos: this.texto(valor.cuentaContableBancos),
            generaCuentaPorCobrarAlFacturar: valor.generaCuentaPorCobrarAlFacturar,
            notaCreditoDisminuyeSaldo: valor.notaCreditoDisminuyeSaldo,
            notaCargoIncrementaSaldo: valor.notaCargoIncrementaSaldo,
            cobroExigeDocumento: valor.cobroExigeDocumento,
            cobroGeneraComplemento: valor.cobroGeneraComplemento,
            diaPrimerCorte: Number(valor.diaPrimerCorte),
            diaSegundoCorte: Number(valor.diaSegundoCorte)
        };
    }

    private texto(valor: string | null): string | null {
        const limpio = valor?.trim();
        return limpio ? limpio : null;
    }

    private aFormulario(configuracion: IConfiguracionCxc): IConfiguracionCxc {
        return {
            ...configuracion,
            cuentaContableClientes: configuracion.cuentaContableClientes ?? '',
            cuentaContableIngresos: configuracion.cuentaContableIngresos ?? '',
            cuentaContableBancos: configuracion.cuentaContableBancos ?? ''
        };
    }

    private crearFormulario(): FieldTree<IConfiguracionCxc> {
        const modelo = signal<IConfiguracionCxc>({ ...CONFIGURACION_CXC_VACIA });
        return form(modelo, (campo) => {
            min(campo.diasCreditoPredeterminado, 0, { message: 'Los días de crédito no pueden ser negativos.' });
            min(campo.limiteCreditoPredeterminado, 0, { message: 'El límite de crédito no puede ser negativo.' });
            min(campo.diaPrimerCorte, 1, { message: 'El día de corte debe estar entre 1 y 31.' });
            max(campo.diaPrimerCorte, 31, { message: 'El día de corte debe estar entre 1 y 31.' });
            min(campo.diaSegundoCorte, 1, { message: 'El día de corte debe estar entre 1 y 31.' });
            max(campo.diaSegundoCorte, 31, { message: 'El día de corte debe estar entre 1 y 31.' });
            maxLength(campo.cuentaContableClientes, 20, { message: 'La cuenta contable no puede exceder 20 caracteres.' });
            maxLength(campo.cuentaContableIngresos, 20, { message: 'La cuenta contable no puede exceder 20 caracteres.' });
            maxLength(campo.cuentaContableBancos, 20, { message: 'La cuenta contable no puede exceder 20 caracteres.' });
            validate(campo.diaSegundoCorte, ({ value, valueOf }) => {
                const segundo = value();
                const primero = valueOf(campo.diaPrimerCorte);
                return segundo != null && primero != null && segundo === primero
                    ? { kind: 'cortes-distintos', message: 'Los cortes de cobranza deben ser días distintos.' }
                    : null;
            });
        });
    }
}

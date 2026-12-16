import { Component, computed, inject, signal } from '@angular/core';
import { FieldTree, form, FormField, maxLength, pattern, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Drawer } from 'primeng/drawer';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { AvisosServicio } from '@nucleo/servicios';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente, TarjetaCreditoComponente } from '@compartido/componentes';
import { ConfiguracionCxcServicio } from '@funcionalidades/tesoreria/cxc/servicios/configuracion-cxc.servicio';
import { ICuentaOrganizacion, IGuardarCuentaOrganizacion } from '@funcionalidades/tesoreria/cxc/servicios/cuenta-bancaria-organizacion.servicio';
import { CuentaBancariaOrganizacionStore } from '@funcionalidades/tesoreria/cxc/stores/cuenta-bancaria-organizacion.store';

interface IFormularioCuenta {
    codigo: string;
    banco: string;
    nombreCuenta: string;
    titularCuenta: string;
    numeroCuenta: string;
    clabe: string;
    swift: string;
    monedaId: number | null;
    cuentaContable: string;
    esPrincipal: boolean;
}

const VACIO: IFormularioCuenta = {
    codigo: '', banco: '', nombreCuenta: '', titularCuenta: '', numeroCuenta: '', clabe: '', swift: '',
    monedaId: null, cuentaContable: '', esPrincipal: false
};

@Component({
    selector: 'app-configuracion-cuentas-bancarias-cxc',
    templateUrl: './configuracion-cuentas-bancarias-cxc.componente.html',
    imports: [ButtonDirective, Checkbox, Drawer, EtiquetaFormularioComponente, FormField, InputText, MensajeAyudaErrorComponente, PIcon, Select, TarjetaCreditoComponente]
})
export class ConfiguracionCuentasBancariasCxcComponente {
    private readonly avisos = inject(AvisosServicio);
    private readonly catalogos = inject(ConfiguracionCxcServicio);
    protected readonly store = inject(CuentaBancariaOrganizacionStore);
    protected readonly monedas = signal<{ etiqueta: string; valor: number }[]>([]);
    protected readonly formulario = this.crearFormulario();
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar cuenta bancaria' : 'Nueva cuenta bancaria');

    constructor() {
        void this.iniciar();
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const id = this.editandoId();
        const guardado = await this.store.guardar(id, this.valores());
        if (!guardado) return;
        this.avisos.exito(id ? 'Cuenta actualizada' : 'Cuenta creada');
        this.cerrarDrawer();
    }

    async eliminar(cuenta: ICuentaOrganizacion): Promise<void> {
        if (await this.store.eliminar(cuenta.id)) this.avisos.exito('Cuenta eliminada');
    }

    abrirNuevo(): void {
        this.editandoId.set(null);
        this.formulario().reset({ ...VACIO });
        this.drawerVisible.set(true);
    }

    editar(cuenta: ICuentaOrganizacion): void {
        this.editandoId.set(cuenta.id);
        this.formulario().reset({
            codigo: cuenta.codigo, banco: cuenta.banco, nombreCuenta: cuenta.nombreCuenta ?? '', titularCuenta: cuenta.titularCuenta,
            numeroCuenta: cuenta.numeroCuenta ?? '', clabe: cuenta.clabe ?? '', swift: cuenta.swift ?? '',
            monedaId: cuenta.monedaId, cuentaContable: cuenta.cuentaContable, esPrincipal: cuenta.esPrincipal
        });
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.formulario().reset({ ...VACIO });
    }

    nombreMoneda(id: number | null): string {
        return this.monedas().find(opcion => opcion.valor === id)?.etiqueta ?? '—';
    }

    texto(valor: unknown): string {
        return String(valor ?? '');
    }

    private async iniciar(): Promise<void> {
        const monedas = await this.catalogos.monedas().catch(() => []);
        this.monedas.set(monedas.filter(moneda => moneda.id != null).map(moneda => ({ valor: moneda.id!, etiqueta: moneda.codigo })));
        await this.store.listar();
    }

    private valores(): IGuardarCuentaOrganizacion {
        const valor = this.formulario().value();
        const limpio = (texto: string) => texto.trim() || null;
        return {
            codigo: valor.codigo.trim().toUpperCase(),
            banco: valor.banco.trim(),
            titularCuenta: valor.titularCuenta.trim(),
            monedaId: Number(valor.monedaId),
            cuentaContable: valor.cuentaContable.trim(),
            unidadNegocioId: null,
            nombreCuenta: limpio(valor.nombreCuenta),
            numeroCuenta: limpio(valor.numeroCuenta),
            clabe: limpio(valor.clabe),
            swift: limpio(valor.swift),
            esPrincipal: valor.esPrincipal,
            observaciones: null
        };
    }

    private crearFormulario(): FieldTree<IFormularioCuenta> {
        const modelo = signal<IFormularioCuenta>({ ...VACIO });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            maxLength(campo.codigo, 20, { message: 'Usa máximo 20 caracteres.' });
            required(campo.banco, { message: 'El banco es obligatorio.' });
            required(campo.titularCuenta, { message: 'El titular es obligatorio.' });
            required(campo.monedaId, { message: 'La moneda es obligatoria.' });
            required(campo.cuentaContable, { message: 'La cuenta contable es obligatoria.' });
            maxLength(campo.cuentaContable, 20, { message: 'Usa máximo 20 caracteres.' });
            pattern(campo.clabe, /^\d{18}$/, { when: ({ value }) => !!String(value() ?? '').trim(), message: 'La CLABE debe tener 18 dígitos.' });
        });
    }
}

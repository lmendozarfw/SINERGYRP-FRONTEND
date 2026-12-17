import { Component, computed, inject, Injector, signal } from "@angular/core";
import { FieldTree, form, pattern, required } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { Drawer } from "primeng/drawer";
import { PIcon } from "@primeicons/angular";
import { CUENTA_BANCARIA_PROVEEDOR_VACIA, ICuentaBancariaProveedor } from "../../../../modelos/cuenta-bancaria-proveedor.interface";
import { TarjetaCreditoComponente } from "@compartido/componentes/tarjeta-credito/tarjeta-credito.componente";
import { EXPRESION_REGULAR_SWIFT } from "@compartido/constantes/expresion-regular-swift";
import { CopiarTextoComponente } from "@compartido/componentes/copiar-texto/copiar-texto.componente";
import { FormularioCuentaBancariaProveedorComponente } from "../formulario-cuenta-bancaria-proveedor/formulario-cuenta-bancaria-proveedor.componente";
import { AvisosServicio } from "@nucleo/servicios";
import { ProveedorServicio } from "../../../../servicios/proveedor.servicio";
import { ProveedorStore } from "../../../../stores/proveedor.store";

@Component({
    selector: 'app-cuentas-bancarias-proveedor',
    templateUrl: './cuentas-bancarias-proveedor.componente.html',
    imports: [ButtonDirective, CopiarTextoComponente, Drawer, FormularioCuentaBancariaProveedorComponente, PIcon, TarjetaCreditoComponente]
})
export class CuentasBancariasProveedorComponente {
    private readonly injector = inject(Injector);
    private readonly store = inject(ProveedorStore);
    private readonly servicio = inject(ProveedorServicio);
    private readonly avisos = inject(AvisosServicio);

    protected readonly formulario: FieldTree<ICuentaBancariaProveedor> = this.crearFormulario();
    protected readonly cuentas = computed(() => (this.store.detalle()?.cuentasBancarias ?? []).map(cuenta => ({
        id: cuenta.id, idProveedor: this.store.detalle()?.id ?? null, banco: cuenta.banco, nombreCuenta: cuenta.nombreCuenta ?? '',
        titularCuenta: cuenta.titularCuenta ?? '', numeroCuenta: cuenta.numeroCuenta ?? '', clabe: cuenta.clabe ?? '',
        idMoneda: cuenta.monedaId, activa: cuenta.activo, observaciones: cuenta.observaciones ?? '', swift: cuenta.swift ?? ''
    })));
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => this.editandoId() ? 'Editar cuenta bancaria' : 'Nueva cuenta bancaria');

    readonly tieneInformacionPendiente = computed(() => {
        const f = this.formulario();
        return f.dirty() || (f.touched() && f.invalid());
    });

    abrirNuevo(): void {
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
        this.drawerVisible.set(true);
    }

    editar(item: ICuentaBancariaProveedor & { id: number }): void {
        this.editandoId.set(item.id);
        this.formulario().reset(this.aForm(item));
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
    }

    async guardar(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;
        const proveedorId = this.store.detalle()?.id;
        const valores = this.obtenerValores(this.formulario);
        if (!proveedorId || !valores.idMoneda) return;
        const limpio = (texto: string) => texto.trim() || null;
        const cuerpo = {
            banco: valores.banco, monedaId: valores.idMoneda, nombreCuenta: limpio(valores.nombreCuenta), titularCuenta: limpio(valores.titularCuenta),
            numeroCuenta: limpio(valores.numeroCuenta), clabe: limpio(valores.clabe), swift: limpio(valores.swift), observaciones: limpio(valores.observaciones)
        };
        const id = this.editandoId();
        const guardado = await this.store.relacion(id ? this.servicio.actualizarCuenta(proveedorId, id, cuerpo) : this.servicio.crearCuenta(proveedorId, cuerpo));
        if (!guardado) return;
        this.avisos.exito('Cuenta guardada');
        this.cerrarDrawer();
    }

    async eliminar(item: { id: number }): Promise<void> {
        const proveedorId = this.store.detalle()?.id;
        if (!proveedorId) return;
        if (await this.store.relacion(this.servicio.eliminarCuenta(proveedorId, item.id))) this.avisos.exito('Cuenta eliminada');
    }

    private crearFormulario(cuenta?: ICuentaBancariaProveedor): FieldTree<ICuentaBancariaProveedor> {
        const modelo = signal<ICuentaBancariaProveedor>({ ...CUENTA_BANCARIA_PROVEEDOR_VACIA, ...cuenta });
        return form(modelo, (campo) => {
            required(campo.banco, { message: 'El banco es obligatorio.' });
            required(campo.idMoneda, { message: 'La moneda es obligatoria.' });
            pattern(campo.numeroCuenta, /^[0-9]{1,20}$/, { when: ({ value }) => !!String(value() ?? '').trim(), message: 'Usa solo números.' });
            pattern(campo.swift, EXPRESION_REGULAR_SWIFT, { when: ({ value }) => !!String(value() ?? '').trim(), message: 'Debe ser de 8 a 11 caracteres.' })
        }, { injector: this.injector });
    }

    private obtenerValores(formulario: FieldTree<ICuentaBancariaProveedor>): ICuentaBancariaProveedor {
        const idMoneda = formulario.idMoneda().value();
        return {
            idProveedor: null,
            banco: String(formulario.banco().value() ?? '').trim(),
            nombreCuenta: String(formulario.nombreCuenta().value()),
            titularCuenta: String(formulario.titularCuenta().value()),
            numeroCuenta: String(formulario.numeroCuenta().value()),
            clabe: String(formulario.clabe().value()),
            idMoneda: typeof idMoneda === 'number' ? idMoneda : null,
            activa: formulario.activa().value() === true,
            observaciones: String(formulario.observaciones().value()),
            swift: String(formulario.swift?.().value() ?? '').trim()
        };
    }

    private aForm(cuenta: ICuentaBancariaProveedor): ICuentaBancariaProveedor {
        return {
            idProveedor: cuenta.idProveedor ?? null,
            banco: cuenta.banco ?? '',
            nombreCuenta: cuenta.nombreCuenta ?? '',
            titularCuenta: cuenta.titularCuenta ?? '',
            numeroCuenta: cuenta.numeroCuenta ?? '',
            clabe: cuenta.clabe ?? '',
            idMoneda: cuenta.idMoneda ?? null,
            activa: cuenta.activa === true,
            observaciones: cuenta.observaciones ?? '',
            swift: cuenta.swift ?? ''
        };
    }

    private reiniciarFormulario(formulario: FieldTree<ICuentaBancariaProveedor>): void {
        formulario().reset({ ...CUENTA_BANCARIA_PROVEEDOR_VACIA });
    }
}

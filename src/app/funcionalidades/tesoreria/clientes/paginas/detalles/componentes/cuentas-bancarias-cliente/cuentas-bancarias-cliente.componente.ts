import { Component, computed, inject, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { PIcon } from '@primeicons/angular';
import { DialogoConfirmacionServicio, TarjetaCreditoComponente } from '@compartido/componentes';
import {
  CUENTA_BANCARIA_FORM_VACIO,
  FormularioCuentaBancariaClienteComponente,
  ICuentaBancariaClienteForm,
} from '../formulario-cuenta-bancaria-cliente/formulario-cuenta-bancaria-cliente.componente';
import { IClienteCuentaBancaria } from '../../../../modelos/cliente.interface';
import { ClienteStore } from '@funcionalidades/tesoreria/clientes/stores';
import { IActualizarCuentaBancariaClientePayload, ICrearCuentaBancariaClientePayload } from '@funcionalidades/tesoreria/clientes/servicios';

@Component({
  selector: 'app-cuentas-bancarias-cliente',
  templateUrl: './cuentas-bancarias-cliente.componente.html',
  imports: [ButtonDirective, Drawer, FormularioCuentaBancariaClienteComponente, PIcon, TarjetaCreditoComponente],
})
export class CuentasBancariasClienteComponente {
  protected readonly store = inject(ClienteStore);
    private readonly confirmacionServicio = inject(DialogoConfirmacionServicio);
  
    private readonly formularioModel = signal<ICuentaBancariaClienteForm>({ ...CUENTA_BANCARIA_FORM_VACIO });
    protected readonly formulario = form(this.formularioModel, (campo) => {
      required(campo.banco, { message: 'El banco es obligatorio.' });
      required(campo.titularCuenta, { message: 'El titular de la cuenta es obligatorio.' });
      required(campo.numeroCuenta, { message: 'El número de cuenta es obligatorio.' });
    });
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() => (this.editandoId() ? 'Editar cuenta bancaria' : 'Nueva cuanta bancaria'));
  
    readonly cuentasBancarias = computed(() => this.store.clienteSeleccionado()?.cuentasBancarias ?? []);
  
    async ngOnInit(): Promise<void> {
    }
  
    abrirNuevo(): void {
      this.editandoId.set(null);
      this.formulario().reset({ ...CUENTA_BANCARIA_FORM_VACIO });
      this.drawerVisible.set(true);
    }
  
    async editar(item: IClienteCuentaBancaria): Promise<void> {
      this.editandoId.set(item.id);
      this.formularioModel.set(this.aForm(item));
      this.drawerVisible.set(true);
    }
  
    cerrarDrawer(): void {
      this.drawerVisible.set(false);
      this.editandoId.set(null);
      this.formulario().reset({ ...CUENTA_BANCARIA_FORM_VACIO });
    }
  
    async guardar(): Promise<void> {
      this.formulario().markAsTouched();
      if (this.formulario().invalid()) return;
      const clienteId = this.store.clienteSeleccionado()?.id;
      if (!clienteId) return;
  
      const valores = this.obtenerValores();
      const id = this.editandoId();
      if (id) {
        await this.store.actualizarCuentaBancaria(clienteId, id, valores);
      } else {
        await this.store.crearCuentaBancaria(clienteId, valores);
      }
      this.cerrarDrawer();
    }
  
    async eliminar(item: IClienteCuentaBancaria): Promise<void> {
      this.confirmacionServicio.mostrar({
        titulo: 'Eliminar cuenta bancaria',
        mensaje: `Esta acción eliminará la cuenta "${item.nombreCuenta}" ¿Desea continuar?`,
        textoAceptar: 'Eliminar',
        textoCancelar: 'Cancelar',
        alConfirmar: async () => {
          const clienteId = this.store.clienteSeleccionado()?.id;
          if (!clienteId) return;
          await this.store.eliminarCuentaBancaria(clienteId, item.id);
        }
      });
    }
  
    private obtenerValores() : ICrearCuentaBancariaClientePayload | IActualizarCuentaBancariaClientePayload {
      const m = this.formularioModel();
      const req = (v: unknown) => String(v ?? '').trim();
      return {
        banco: req(m.banco),
        monedaId: m.monedaId,
        titularCuenta: req(m.titularCuenta),
        nombreCuenta: m.nombreCuenta,
        numeroCuenta: req(m.numeroCuenta),
        clabe: m.clabe,
        observaciones: m.observaciones
      };
    }
  
    private aForm(d: IClienteCuentaBancaria): ICuentaBancariaClienteForm {
      return {
        banco: d.banco,
        monedaId: d.monedaId,
        titularCuenta: d.titularCuenta,
        nombreCuenta: d.nombreCuenta ?? '',
        numeroCuenta: d.numeroCuenta ?? '',
        clabe: d.clabe ?? '',
        observaciones: d.observaciones ?? ''
      };
    }
}

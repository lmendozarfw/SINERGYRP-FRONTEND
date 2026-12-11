import { Component, computed, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { PIcon } from '@primeicons/angular';
import { TarjetaCreditoComponente } from '@compartido/componentes';
import {
  CUENTA_BANCARIA_FORM_VACIO,
  FormularioCuentaBancariaClienteComponente,
  ICuentaBancariaClienteForm,
} from '../formulario-cuenta-bancaria-cliente/formulario-cuenta-bancaria-cliente.componente';
import { IClienteCuentaBancaria } from '../../../../modelos/cliente.interface';

@Component({
  selector: 'app-cuentas-bancarias-cliente',
  templateUrl: './cuentas-bancarias-cliente.componente.html',
  imports: [ButtonDirective, Drawer, FormularioCuentaBancariaClienteComponente, PIcon, TarjetaCreditoComponente],
})
export class CuentasBancariasClienteComponente {
  private readonly formularioModel = signal<ICuentaBancariaClienteForm>({ ...CUENTA_BANCARIA_FORM_VACIO });
  protected readonly formulario = form(this.formularioModel, (campo) => {
    required(campo.banco, { message: 'El banco es obligatorio.' });
  });

  protected readonly cuentas = signal<IClienteCuentaBancaria[]>([]);
  protected readonly drawerVisible = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly tituloDrawer = computed(() => (this.editandoId() ? 'Editar cuenta bancaria' : 'Nueva cuenta bancaria'));

  readonly tieneInformacionPendiente = computed(() => {
    const f = this.formulario();
    return f.dirty() || (f.touched() && f.invalid());
  });

  private siguienteId = 1;

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.formularioModel.set({ ...CUENTA_BANCARIA_FORM_VACIO });
    this.drawerVisible.set(true);
  }

  editar(item: IClienteCuentaBancaria): void {
    this.editandoId.set(item.id);
    this.formularioModel.set({
      banco: item.banco ?? '',
      nombreCuenta: item.nombreCuenta ?? '',
      titularCuenta: item.titularCuenta ?? '',
      numeroCuenta: item.numeroCuenta ?? '',
      clabe: item.clabe ?? '',
      monedaId: item.monedaId ?? null,
      observaciones: item.observaciones ?? '',
    });
    this.drawerVisible.set(true);
  }

  cerrarDrawer(): void {
    this.drawerVisible.set(false);
    this.editandoId.set(null);
    this.formularioModel.set({ ...CUENTA_BANCARIA_FORM_VACIO });
  }

  guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;
    const m = this.formularioModel();
    const valores: IClienteCuentaBancaria = {
      id: this.editandoId() ?? this.siguienteId++,
      banco: String(m.banco ?? '').trim(),
      nombreCuenta: m.nombreCuenta?.trim() || null,
      titularCuenta: String(m.titularCuenta ?? '').trim(),
      numeroCuenta: m.numeroCuenta?.trim() || null,
      clabe: m.clabe?.trim() || null,
      monedaId: typeof m.monedaId === 'number' ? m.monedaId : 1,
      observaciones: m.observaciones?.trim() || null,
    };
    const id = this.editandoId();
    if (id) {
      this.cuentas.update((items) => items.map((i) => (i.id === id ? valores : i)));
    } else {
      this.cuentas.update((items) => [valores, ...items]);
    }
    this.cerrarDrawer();
  }

  eliminar(item: IClienteCuentaBancaria): void {
    this.cuentas.update((items) => items.filter((i) => i.id !== item.id));
  }
}

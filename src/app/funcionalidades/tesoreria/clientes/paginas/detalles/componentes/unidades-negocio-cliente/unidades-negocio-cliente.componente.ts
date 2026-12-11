import { Component, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, required } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { PIcon } from '@primeicons/angular';
import { FormularioUnidadNegocioClienteComponente } from '../formulario-unidad-negocio-cliente/formulario-unidad-negocio-cliente.componente';

export interface IUnidadNegocioClienteForm {
  idUnidadNegocio: number | null;
  esPrincipal: boolean;
  fechaInicio: Date | null;
  fechaFin: Date | null;
}

export interface IUnidadNegocioClienteItem {
  id: number;
  idUnidadNegocio: number | null;
  esPrincipal: boolean;
  fechaInicio: Date | null;
  fechaFin: Date | null;
}

@Component({
  selector: 'app-unidades-negocio-cliente',
  templateUrl: './unidades-negocio-cliente.componente.html',
  imports: [DatePipe, ButtonDirective, Drawer, PIcon, FormularioUnidadNegocioClienteComponente],
})
export class UnidadesNegocioClienteComponente {
  private readonly formularioModel = signal<IUnidadNegocioClienteForm>({
    idUnidadNegocio: null,
    esPrincipal: false,
    fechaInicio: null,
    fechaFin: null,
  });
  protected readonly formulario = form(this.formularioModel, (campo) => {
    required(campo.idUnidadNegocio, { message: 'Selecciona una unidad de negocio.' });
    required(campo.fechaInicio, { message: 'La fecha de inicio es obligatoria.' });
  });
  protected readonly unidades = signal<IUnidadNegocioClienteItem[]>([]);
  protected readonly drawerVisible = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly tituloDrawer = computed(() => (this.editandoId() ? 'Editar unidad de negocio' : 'Nueva unidad de negocio'));

  readonly tieneInformacionPendiente = computed(() => {
    const f = this.formulario();
    return f.dirty() || (f.touched() && f.invalid());
  });

  readonly opcionesUnidadNegocio = [
    { label: 'Manufactura', value: 1 },
    { label: 'Comercialización', value: 2 },
    { label: 'Servicios', value: 3 },
  ];

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.formularioModel.set({ idUnidadNegocio: null, esPrincipal: false, fechaInicio: null, fechaFin: null });
    this.drawerVisible.set(true);
  }

  editar(unidad: IUnidadNegocioClienteItem): void {
    this.editandoId.set(unidad.id);
    this.formularioModel.set({
      idUnidadNegocio: unidad.idUnidadNegocio ?? null,
      esPrincipal: unidad.esPrincipal ?? false,
      fechaInicio: this.toDate(unidad.fechaInicio),
      fechaFin: this.toDate(unidad.fechaFin),
    });
    this.drawerVisible.set(true);
  }

  private toDate(valor: Date | string | null): Date | null {
    if (!valor) return null;
    if (valor instanceof Date) return valor;
    const d = new Date(String(valor));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  cerrarDrawer(): void {
    this.drawerVisible.set(false);
    this.editandoId.set(null);
    this.formularioModel.set({ idUnidadNegocio: null, esPrincipal: false, fechaInicio: null, fechaFin: null });
  }

  guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;
    const m = this.formularioModel();
    const valores: IUnidadNegocioClienteItem = {
      id: this.editandoId() ?? Date.now(),
      idUnidadNegocio: typeof m.idUnidadNegocio === 'number' ? m.idUnidadNegocio : null,
      esPrincipal: m.esPrincipal === true,
      fechaInicio: m.fechaInicio ?? null,
      fechaFin: m.fechaFin ?? null,
    };
    const id = this.editandoId();
    if (id) {
      this.unidades.update((items) => items.map((i) => (i.id === id ? valores : i)));
    } else {
      this.unidades.update((items) => [valores, ...items]);
    }
    this.cerrarDrawer();
  }

  eliminar(unidad: IUnidadNegocioClienteItem): void {
    this.unidades.update((items) => items.filter((i) => i.id !== unidad.id));
  }

  obtenerNombreUnidad(idUnidadNegocio: number | null): string {
    return this.opcionesUnidadNegocio.find((o) => o.value === idUnidadNegocio)?.label ?? 'Sin unidad';
  }
}

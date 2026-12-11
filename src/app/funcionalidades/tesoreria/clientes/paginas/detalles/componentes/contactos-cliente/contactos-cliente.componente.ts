import { Component, computed, inject, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { PIcon } from '@primeicons/angular';
import { IClienteContacto } from '../../../../modelos/cliente.interface';
import {
  CONTACTO_FORM_VACIO,
  FormularioContactoClienteComponente,
  IContactoClienteForm,
} from '../formulario-contacto-cliente/formulario-contacto-cliente.componente';
import { ClienteStore } from '@funcionalidades/tesoreria/clientes/stores';
import { DialogoConfirmacionServicio, TarjetaContactoComponente } from '@compartido/componentes';

@Component({
  selector: 'app-contactos-cliente',
  templateUrl: './contactos-cliente.componente.html',
  imports: [ButtonDirective, Drawer, FormularioContactoClienteComponente, PIcon, TarjetaContactoComponente],
})
export class ContactosClienteComponente {
  protected readonly store = inject(ClienteStore);
  private readonly confirmarServicio = inject(DialogoConfirmacionServicio);

  private readonly formularioModel = signal<IContactoClienteForm>({ ...CONTACTO_FORM_VACIO });
  protected readonly formulario = form(this.formularioModel, (campo) => {
    required(campo.nombre, { message: 'El nombre es obligatorio.' });
  });

  protected readonly drawerVisible = signal(false);
  protected readonly editandoId = signal<number | null>(null);
  protected readonly tituloDrawer = computed(() => (this.editandoId() ? 'Editar contacto' : 'Nuevo contacto'));

  protected readonly contactos = computed(() => this.store.clienteSeleccionado()?.contactos ?? []);

  abrirNuevo(): void {
    this.editandoId.set(null);
    this.formularioModel.set({ ...CONTACTO_FORM_VACIO });
    this.drawerVisible.set(true);
  }

  cerrarDrawer(): void {
    this.drawerVisible.set(false);
    this.editandoId.set(null);
    this.formularioModel.set({ ...CONTACTO_FORM_VACIO });
  }

  editar(item: IClienteContacto): void {
    this.editandoId.set(item.id);
    this.formularioModel.set(this.aForm(item));
    this.drawerVisible.set(true);
  }

  async guardar(): Promise<void> {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;
    const clienteId = this.store.clienteSeleccionado()?.id;
    if (!clienteId) return;

    const valores = this.obtenerValores();
    const id = this.editandoId();
    if (id) {
      await this.store.actualizarContacto(clienteId, id, valores);
    } else {
      await this.store.crearContacto(clienteId, valores);
    }
    this.cerrarDrawer();
  }

  async eliminar(item: IClienteContacto): Promise<void> {
    this.confirmarServicio.mostrar({
      titulo: 'Eliminar contacto',
      mensaje: `Esta acción eliminará a "${item.nombre}". ¿Deseas continuar?`,
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        const clienteId = this.store.clienteSeleccionado()?.id;
        if (!clienteId) return;
        await this.store.eliminarContacto(clienteId, item.id);
      }
    });
  }

  private aForm(contacto: IClienteContacto): IContactoClienteForm {
    return {
      tipoContacto: (contacto.tipoContacto as unknown as string) ?? '',
      nombre: contacto.nombre ?? '',
      puesto: contacto.puesto ?? '',
      email: contacto.email ?? '',
      telefono: contacto.telefono ?? '',
      esPrincipal: contacto.esPrincipal ?? false,
    };
  }

  private obtenerValores() {
    const m = this.formularioModel();
    const txt = (v: unknown) => {
      const s = String(v ?? '').trim();
      return s || null;
    };
    return {
      nombre: String(m.nombre ?? '').trim(),
      puesto: txt(m.puesto),
      tipoContacto: txt(m.tipoContacto),
      telefono: txt(m.telefono),
      email: txt(m.email),
      esPrincipal: m.esPrincipal === true,
    };
  }
}

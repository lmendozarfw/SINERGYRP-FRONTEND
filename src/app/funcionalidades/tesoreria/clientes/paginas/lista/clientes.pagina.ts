import { CommonModule, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BarraAccionesMasivasComponente, CopiarTextoComponente, DialogoConfirmacionServicio, EncabezadoPaginaComponente, IslaNotificacionesServicio } from '@compartido/componentes';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { IClienteRegistro } from '../../modelos/cliente.interface';
import { ClienteStore } from '../../stores';
import { TIPO_PERSONA, TipoPersonaEnum } from '@funcionalidades/tesoreria/cxc/enums';

@Component({
  selector: 'app-clientes-pagina',
  imports: [
    CommonModule,
    DecimalPipe,
    ButtonDirective,
    IconField,
    InputIcon,
    InputText,
    Select,
    TableModule,
    PIcon,
    Tag,
    EncabezadoPaginaComponente,
    CopiarTextoComponente,
    BarraAccionesMasivasComponente,
  ],
  templateUrl: './clientes.pagina.html',
})
export class ClientesPagina implements OnInit {
  private readonly rutas = inject(Router);
  private readonly dialogoConfirmacion = inject(DialogoConfirmacionServicio);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  protected readonly store = inject(ClienteStore);

  readonly seleccion = signal<IClienteRegistro[]>([]);
  readonly busqueda = signal('');

  readonly opcionesTipoPersona: IOpcionSelector[] = [...TIPO_PERSONA];

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'clients', etiqueta: 'Clientes', ruta: '/app/clientes', deshabilitado: true },
    ]);
  }

  async ngOnInit(): Promise<void> {
    await this.store.listar();
  }

  onBuscar(valor: string): void {
    this.busqueda.set(valor);
  }

  async onLazyLoad(event: TableLazyLoadEvent): Promise<void> {
    const pagina = Math.floor((event.first ?? 0) / (event.rows ?? 10)) + 1;
    const registros = event.rows ?? 10;
    await this.store.listar(pagina, registros);
  }

  etiquetaTipoPersona(tipo: TipoPersonaEnum): string {
    return tipo === TipoPersonaEnum.Moral ? 'Moral' : 'Física';
  }

  severidadTipoPersona(tipo: TipoPersonaEnum): 'info' | 'success' {
    return tipo === TipoPersonaEnum.Moral ? 'info' : 'success';
  }

  irACrearCliente(): void {
    this.rutas.navigate(['/app', 'clientes', 'nuevo']);
  }

  irADetalle(cliente: IClienteRegistro): void {
    this.rutas.navigate(['/app', 'clientes', cliente.id]);
  }

  irAEstadoCuenta(cliente: IClienteRegistro): void {
    this.rutas.navigate(['/app', 'clientes', cliente.id, 'estado-cuenta']);
  }

  limpiarSeleccion(): void {
    this.seleccion.set([]);
  }

  eliminar(cliente: IClienteRegistro): void {
    this.dialogoConfirmacion.mostrar({
      titulo: '¿Eliminar cliente?',
      mensaje: `Esta acción eliminará a "${cliente.razonSocial}". ¿Deseas continuar?`,
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        const ok = await this.store.eliminar(cliente.id);
        if (ok) {
          this.isla.exito('Cliente eliminado', 'El cliente se eliminó correctamente.');
          this.seleccion.set(this.seleccion().filter((c) => c.id !== cliente.id));
        } else {
          this.isla.error('No se pudo eliminar', 'Intenta nuevamente.');
        }
      },
    });
  }
}

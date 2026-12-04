import { Component, computed, inject, input, model, OnInit, output, signal } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { Menu } from 'primeng/menu';
import { PIcon } from '@primeicons/angular';
import { IOrganizacionSelector, OrganizacionStore } from '@compartido/organizacion';
import { AccionUsuarioMenu, ElementoMenu, MenuServicio } from '@nucleo/servicios';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';

interface OpcionEspacioTrabajo extends MenuItem {
  id: string;
  etiqueta: string;
  inicial: string;
  detalle: string;
  organizacion: IOrganizacionSelector;
}

@Component({
  selector: 'app-sidebar',
  host: { class: 'block h-full' },
  imports: [Menu, PIcon],
  templateUrl: './sidebar.componente.html',
})
export class SidebarComponente implements OnInit {
  private readonly organizacionStore = inject(OrganizacionStore);
  private readonly autenticacionStore = inject(AutenticacionStore);

  readonly menu = inject(MenuServicio);

  readonly movil = input(false);
  readonly contraido = model(false);
  readonly navegar = output<void>();

  readonly estaContraido = computed(() => this.contraido() && !this.movil());

  private readonly organizacionSeleccionada = signal<string | null>(null);

  readonly organizacionesPorUsuario = computed<OpcionEspacioTrabajo[]>(() =>
    this.organizacionStore.organizacionesPorUsuario().map((organizacion) => ({
      id: String(organizacion.id),
      etiqueta: organizacion.nombre,
      inicial: organizacion.nombre.charAt(0),
      detalle: organizacion.codigo,
      organizacion,
    })),
  );

  readonly organizacionActual = computed<IOrganizacionSelector | null>(() => {
    const organizaciones = this.organizacionStore.organizacionesPorUsuario();
    const seleccionada = this.organizacionSeleccionada();
    return organizaciones.find((organizacion) => organizacion.nombre === seleccionada) ?? organizaciones[0] ?? null;
  });

  nombreUsuario = computed(() => {
    const usuario = this.autenticacionStore.usuario();
    return `${usuario?.nombre}`;
  });

  ngOnInit(): void {
    this.organizacionStore.obtenerPorUsuario();
  }

  alternarSubmenu(elemento: ElementoMenu): void {
    if (this.menu.alternarSubmenu(elemento)) {
      this.navegar.emit();
    }
  }

  abrir(elemento: ElementoMenu): void {
    this.menu.abrir(elemento);
    this.navegar.emit();
  }

  seleccionarEspacioTrabajo(opcion: OpcionEspacioTrabajo, menu: Menu): void {
    this.organizacionSeleccionada.set(opcion.organizacion.nombre);
    menu.hide();
    this.navegar.emit();
  }

  manejarAccionUsuario(accion: AccionUsuarioMenu, menu: Menu): void {
    menu.hide();
    this.menu.ejecutarAccionUsuario(accion);
    this.navegar.emit();
  }
}

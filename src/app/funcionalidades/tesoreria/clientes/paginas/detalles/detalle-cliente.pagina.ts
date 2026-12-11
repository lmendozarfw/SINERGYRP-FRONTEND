import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';
import { Tooltip } from 'primeng/tooltip';
import { AvisoInformativoComponente, EncabezadoPaginaComponente, RecursoNoEncontradoComponente } from '@compartido/componentes';
import { IPestanaComponente } from '@compartido/interfaces/pestana-componente.interface';
import { DatosGeneralesClienteComponente } from './componentes/datos-generales-cliente/datos-generales-cliente.componente';
import { InformacionFiscalClienteComponente } from './componentes/informacion-fiscal-cliente/informacion-fiscal-cliente.componente';
import { ConfiguracionCreditoClienteComponente } from './componentes/configuracion-credito-cliente/configuracion-credito-cliente.componente';
import { UnidadesNegocioClienteComponente } from './componentes/unidades-negocio-cliente/unidades-negocio-cliente.componente';
import { DomiciliosClienteComponente } from './componentes/domicilios-cliente/domicilios-cliente.componente';
import { ContactosClienteComponente } from './componentes/contactos-cliente/contactos-cliente.componente';
import { CuentasBancariasClienteComponente } from './componentes/cuentas-bancarias-cliente/cuentas-bancarias-cliente.componente';
import { ClienteStore } from '../../stores';
import { MessageModule } from 'primeng/message';
@Component({
  selector: 'app-detalle-cliente-pagina',
  imports: [
    ButtonDirective,
    EncabezadoPaginaComponente,
    RecursoNoEncontradoComponente,
    PIcon,
    Tabs,
    TabList,
    Tab,
    TabPanels,
    TabPanel,
    Tooltip,
    DatosGeneralesClienteComponente,
    InformacionFiscalClienteComponente,
    ConfiguracionCreditoClienteComponente,
    UnidadesNegocioClienteComponente,
    DomiciliosClienteComponente,
    ContactosClienteComponente,
    CuentasBancariasClienteComponente,
    MessageModule,
    AvisoInformativoComponente
  ],
  templateUrl: './detalle-cliente.pagina.html',
})
export class DetalleClientePagina implements OnInit {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly store = inject(ClienteStore);

  readonly datosGenerales = viewChild(DatosGeneralesClienteComponente);
  readonly informacionFiscal = viewChild(InformacionFiscalClienteComponente);
  readonly configuracionCredito = viewChild(ConfiguracionCreditoClienteComponente);
  readonly unidadesNegocio = viewChild(UnidadesNegocioClienteComponente);
  readonly domicilios = viewChild(DomiciliosClienteComponente);
  readonly contactos = viewChild(ContactosClienteComponente);
  readonly cuentasBancarias = viewChild(CuentasBancariasClienteComponente);

  private readonly pestanasBase: Omit<IPestanaComponente, 'deshabilitado'>[] = [
    { valor: '0', titulo: 'Datos generales', descripcion: 'Información principal del cliente.' },
    { valor: '1', titulo: 'Información fiscal', descripcion: 'Datos fiscales y contables del cliente.' },
    { valor: '2', titulo: 'Configuración de crédito', descripcion: 'Condiciones comerciales y de crédito.' },
    { valor: '3', titulo: 'Unidades de negocio', descripcion: 'Unidades de negocio asociadas al cliente.' },
    { valor: '4', titulo: 'Domicilios', descripcion: 'Domicilios registrados del cliente.' },
    { valor: '5', titulo: 'Contactos', descripcion: 'Contactos asociados al cliente.' },
    { valor: '6', titulo: 'Cuentas bancarias', descripcion: 'Cuentas bancarias del cliente.' },
  ];

  readonly pestanaActiva = signal('0');
  readonly clienteId = signal<number | null>(null);
  readonly noEncontrado = signal(false);
  readonly cargando = this.store.cargando;
  readonly cliente = this.store.clienteSeleccionado;
  readonly tabsHabilitados = computed(() => this.clienteId() !== null && !this.noEncontrado());
  readonly pestanas = computed<IPestanaComponente[]>(() =>
    this.pestanasBase.map((p) => ({ ...p, deshabilitado: p.valor !== '0' && !this.tabsHabilitados() }))
  );
  readonly titulo = computed(() => this.cliente()?.razonSocial ?? (this.clienteId() ? 'Detalle de cliente' : 'Nuevo cliente'));

  async ngOnInit(): Promise<void> {
    const idParam = this.ruta.snapshot.paramMap.get('id');
    if (!idParam || idParam === 'nuevo') {
      this.store.limpiarSeleccion();
      this.clienteId.set(null);
      this.noEncontrado.set(false);
      this.configurarBreadcrumb('Nuevo cliente', null);
      return;
    }

    const id = Number(idParam);
    if (!Number.isInteger(id) || id <= 0) {
      this.marcarNoEncontrado();
      return;
    }

    this.clienteId.set(id);
    const cliente = await this.store.obtenerPorId(id);
    if (!cliente) {
      this.marcarNoEncontrado();
      return;
    }
    this.configurarBreadcrumb(cliente.razonSocial, id);
  }

  cambiarPestana(valor: string | number | undefined): void {
    this.pestanaActiva.set(valor === undefined ? '0' : String(valor));
  }

  tieneInformacionPendiente(valor: string): boolean {
    switch (valor) {
      case '0': return this.datosGenerales()?.tieneInformacionPendiente() ?? false;
      case '1': return this.informacionFiscal()?.tieneInformacionPendiente() ?? false;
      case '2': return this.configuracionCredito()?.tieneInformacionPendiente() ?? false;
      case '3': return this.unidadesNegocio()?.tieneInformacionPendiente() ?? false;
      case '4': return this.domicilios()?.tieneInformacionPendiente() ?? false;
      case '5': return this.contactos()?.tieneInformacionPendiente() ?? false;
      case '6': return this.cuentasBancarias()?.tieneInformacionPendiente() ?? false;
      default: return false;
    }
  }

  clienteCreado(idCreado: number): void {
    this.clienteId.set(idCreado);
    this.noEncontrado.set(false);
    this.location.replaceState(`/app/clientes/${idCreado}`);
    this.store.obtenerPorId(idCreado).then((cliente) => {
      if (cliente) {
        this.configurarBreadcrumb(cliente.razonSocial, idCreado);
      }
    });
  }

  irAEstadoCuenta(): void {
    const id = this.clienteId();
    if (id) this.router.navigate(['/app', 'clientes', id, 'estado-cuenta']);
  }

  volverAListado(): void {
    this.router.navigate(['/app', 'clientes']);
  }

  private marcarNoEncontrado(): void {
    this.noEncontrado.set(true);
    this.configurarBreadcrumb('Cliente no encontrado', null);
  }

  private configurarBreadcrumb(etiqueta: string, id: number | null): void {
    this.breadcrumb.configurar([
      { llave: 'clientes', etiqueta: 'Clientes', ruta: '/app/clientes', deshabilitado: false },
      { llave: 'cliente-detalle', etiqueta, ruta: id ? `/app/clientes/${id}` : '/app/clientes/nuevo', deshabilitado: true },
    ]);
  }
}

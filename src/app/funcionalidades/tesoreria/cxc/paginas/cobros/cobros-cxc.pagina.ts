import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { EstadoCobro } from '../../modelos/cobro.interface';
import { CobrosServicio } from '../../servicios/cobros.servicio';

const ETIQUETAS_FORMA_PAGO: Record<string, string> = {
  '01': 'Efectivo',
  '03': 'Transferencia electrónica',
  '04': 'Tarjeta de crédito',
  '99': 'Por definir',
};

const ETIQUETAS_ESTADO: Record<EstadoCobro, string> = {
  aplicado: 'Aplicado',
  parcial: 'Parcial',
  cancelado: 'Cancelado',
};

@Component({
  selector: 'app-cobros-cxc-pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonDirective,
    DatePipe,
    DatePicker,
    DecimalPipe,
    EncabezadoPaginaComponente,
    FormsModule,
    IconField,
    InputIcon,
    InputText,
    PIcon,
    Select,
    TableModule,
    Tag,
  ],
  templateUrl: './cobros-cxc.pagina.html',
})
export class CobrosCxcPagina {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly servicio = inject(CobrosServicio);

  readonly cobros = signal(this.servicio.listar());

  readonly busqueda = signal('');
  readonly rangoFechas = signal<Date[] | null>(null);
  readonly filtroCliente = signal<string | null>(null);
  readonly filtroFormaPago = signal<string | null>(null);
  readonly filtroEstado = signal<EstadoCobro | null>(null);
  readonly filtroMoneda = signal<string | null>(null);

  readonly opcionesCliente = this.servicio.clientes();
  readonly opcionesFormaPago: IOpcionSelector[] = [
    { etiqueta: 'Efectivo', valor: '01' },
    { etiqueta: 'Transferencia electrónica', valor: '03' },
    { etiqueta: 'Tarjeta de crédito', valor: '04' },
  ];
  readonly opcionesEstado: { etiqueta: string; valor: EstadoCobro }[] = [
    { etiqueta: 'Aplicado', valor: 'aplicado' },
    { etiqueta: 'Parcial', valor: 'parcial' },
    { etiqueta: 'Cancelado', valor: 'cancelado' },
  ];
  readonly opcionesMoneda: IOpcionSelector[] = [
    { etiqueta: 'MXN', valor: 'MXN' },
    { etiqueta: 'USD', valor: 'USD' },
  ];

  readonly cobrosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const rango = this.rangoFechas();
    const desde = rango?.[0] ? this.inicioDia(rango[0]) : null;
    const hasta = rango?.[1] ? this.finDia(rango[1]) : null;
    const cliente = this.filtroCliente();
    const formaPago = this.filtroFormaPago();
    const estado = this.filtroEstado();
    const moneda = this.filtroMoneda();

    return this.cobros().filter((cobro) => {
      const fecha = cobro.fechaCobro.getTime();
      const coincideTexto = !texto || [
        cobro.folio,
        cobro.cliente,
        cobro.referencia,
        this.etiquetaFormaPago(cobro.formaPago),
      ].some((valor) => valor.toLowerCase().includes(texto));
      const coincideFecha = (!desde || fecha >= desde) && (!hasta || fecha <= hasta);

      return coincideTexto
        && coincideFecha
        && (!cliente || cobro.idCliente === cliente)
        && (!formaPago || cobro.formaPago === formaPago)
        && (!estado || cobro.estado === estado)
        && (!moneda || cobro.moneda === moneda);
    });
  });

  readonly indicadores = computed(() => {
    const lista = this.cobrosFiltrados();
    const vigentes = lista.filter((c) => c.estado !== 'cancelado');
    const totalIngresado = vigentes.reduce((suma, c) => suma + c.importeBase, 0);
    const aplicados = lista.filter((c) => c.estado === 'aplicado').length;
    const parciales = lista.filter((c) => c.estado === 'parcial').length;
    const cancelados = lista.filter((c) => c.estado === 'cancelado').length;
    return {
      totalIngresado: Math.round(totalIngresado * 100) / 100,
      totalCobros: lista.length,
      aplicados,
      parciales,
      cancelados,
    };
  });

  constructor() {
    this.breadcrumb.configurar([
      { etiqueta: 'Tesorería', llave: 'tesoreria', deshabilitado: true },
      { etiqueta: 'Cuentas por cobrar', llave: 'cuentas-por-cobrar', deshabilitado: true },
      { etiqueta: 'Cobros', llave: 'cobros', deshabilitado: true },
    ]);
  }

  limpiarFiltros(): void {
    this.busqueda.set('');
    this.rangoFechas.set(null);
    this.filtroCliente.set(null);
    this.filtroFormaPago.set(null);
    this.filtroEstado.set(null);
    this.filtroMoneda.set(null);
  }

  etiquetaFormaPago(valor: string): string {
    return ETIQUETAS_FORMA_PAGO[valor] ?? valor;
  }

  etiquetaEstado(valor: EstadoCobro): string {
    return ETIQUETAS_ESTADO[valor];
  }

  severidadEstado(valor: EstadoCobro): 'success' | 'warn' | 'danger' {
    if (valor === 'aplicado') return 'success';
    if (valor === 'parcial') return 'warn';
    return 'danger';
  }

  private inicioDia(fecha: Date): number {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()).getTime();
  }

  private finDia(fecha: Date): number {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 23, 59, 59, 999).getTime();
  }
}

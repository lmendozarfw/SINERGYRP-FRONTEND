import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { AntiguedadSaldosServicio } from '../../servicios/antiguedad-saldos.servicio';

@Component({
  selector: 'app-antiguedad-saldos-cxc-pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonDirective,
    DatePipe,
    DecimalPipe,
    EncabezadoPaginaComponente,
    FormsModule,
    PIcon,
    Select,
    TableModule,
    Tag,
  ],
  templateUrl: './antiguedad-saldos-cxc.pagina.html',
})
export class AntiguedadSaldosCxcPagina {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly router = inject(Router);
  private readonly servicio = inject(AntiguedadSaldosServicio);

  readonly clientes = this.servicio.obtenerClientes();
  readonly clienteId = signal(this.clientes[0]?.valor ?? '');

  readonly reporte = computed(() => this.servicio.obtenerPorCliente(this.clienteId()));
  readonly clienteSeleccionado = computed(() => this.clientes.find((c) => c.valor === this.clienteId()) ?? null);

  readonly buckets = computed(() => {
    const r = this.reporte()?.resumen;
    if (!r) return [];
    return [
      { etiqueta: 'Por vencer', valor: r.porVencer, clase: 'text-ds-ink', icono: 'clock' },
      { etiqueta: '1-30 días', valor: r.vencido1a30, clase: 'text-amber-700', icono: 'exclamation-circle' },
      { etiqueta: '31-60 días', valor: r.vencido31a60, clase: 'text-orange-700', icono: 'exclamation-circle' },
      { etiqueta: '61-90 días', valor: r.vencido61a90, clase: 'text-red-600', icono: 'exclamation-triangle' },
      { etiqueta: 'Más de 90 días', valor: r.vencidoMas90, clase: 'text-red-700', icono: 'exclamation-triangle' },
    ];
  });

  constructor() {
    this.breadcrumb.configurar([
      { etiqueta: 'Tesorería', llave: 'tesoreria', deshabilitado: true },
      { etiqueta: 'Cuentas por cobrar', llave: 'cuentas-por-cobrar', deshabilitado: true },
      { etiqueta: 'Antigüedad de saldos', llave: 'antiguedad-saldos', deshabilitado: true },
    ]);
  }

  cambiarCliente(valor: string): void {
    this.clienteId.set(valor);
  }

  irAAplicarCobro(): void {
    const id = this.clienteId();
    if (!id) return;
    void this.router.navigate(['/app/tesoreria/cuentas-por-cobrar/aplicaciones-cobro'], {
      queryParams: { clienteId: id },
    });
  }

  etiquetaVencimiento(dias: number): string {
    if (dias <= 0) return 'Por vencer';
    return `${dias} días`;
  }

  severidadVencimiento(dias: number): 'success' | 'warn' | 'danger' | 'info' {
    if (dias <= 0) return 'success';
    if (dias <= 30) return 'warn';
    return 'danger';
  }

  imprimir(): void {
    window.print();
  }
}

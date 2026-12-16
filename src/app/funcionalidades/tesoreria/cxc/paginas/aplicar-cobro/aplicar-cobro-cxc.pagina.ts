import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  DialogoConfirmacionServicio,
  EncabezadoPaginaComponente,
  EtiquetaFormularioComponente,
} from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import {
  CLIENTES_FACTURA,
  OPCIONES_FORMA_PAGO,
  OPCIONES_MONEDA,
} from '@funcionalidades/tesoreria/cxc/modelos/factura-catalogos';
import { TipoCambioStore } from '@funcionalidades/tesoreria/catalogos/stores/tipo-cambio.store';
import { PIcon } from '@primeicons/angular';
import { MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { Tooltip } from 'primeng/tooltip';
import { AplicacionCobroServicio } from '../../servicios/aplicacion-cobro.servicio';
import {
  calcularLineaAplicacionCobro,
  calcularResumenAplicacionCobro,
  EstadoLineaAplicacionCobro,
  IAplicacionCobroFormulario,
  IAplicacionCobroLinea,
  redondearImporte,
} from '../../modelos/aplicacion-cobro-formulario.interface';

const CUENTAS_COBRO: IOpcionSelector[] = [
  { etiqueta: 'BBVA · Operaciones MXN ···· 9034', valor: 'BBVA-MXN' },
  { etiqueta: 'BanBajío · Cobros USD ···· 7821', valor: 'BAJIO-USD' },
  { etiqueta: 'Caja general · Efectivo', valor: 'CAJA' },
];

@Component({
  selector: 'app-aplicar-cobro-cxc-pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ButtonDirective,
    Checkbox,
    DatePipe,
    DatePicker,
    DecimalPipe,
    EncabezadoPaginaComponente,
    EtiquetaFormularioComponente,
    FormsModule,
    InputNumber,
    InputText,
    PIcon,
    Select,
    Tag,
    Textarea,
    Tooltip,
  ],
  templateUrl: './aplicar-cobro-cxc.pagina.html',
  styleUrl: './aplicar-cobro-cxc.pagina.scss',
})
export class AplicarCobroCxcPagina {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  private readonly mensajes = inject(MessageService);
  private readonly servicio = inject(AplicacionCobroServicio);
  private readonly tipoCambioStore = inject(TipoCambioStore);

  readonly clienteId = signal('1');
  readonly fechaCobro = signal(new Date());
  readonly monedaPago = signal('MXN');
  readonly idTipoCambioPago = signal<number | null>(0);
  readonly importeCobro = signal(20000);
  readonly formaPago = signal('03');
  readonly referencia = signal('TRF-2026-001284');
  readonly cuentaBancaria = signal('BBVA-MXN');
  readonly observaciones = signal('Transferencia recibida del cliente.');
  readonly lineas = signal<IAplicacionCobroLinea[]>([]);

  readonly clientes = CLIENTES_FACTURA;
  readonly opcionesMoneda = OPCIONES_MONEDA;
  readonly opcionesFormaPago = OPCIONES_FORMA_PAGO;
  readonly opcionesCuenta = CUENTAS_COBRO;

  readonly clienteSeleccionado = computed(() =>
    this.clientes.find((cliente) => cliente.valor === this.clienteId()),
  );

  readonly opcionesTipoCambio = computed<IOpcionSelector[]>(() => {
    if (this.monedaPago() === 'MXN') {
      return [{ etiqueta: 'MXN → MXN · 1.0000 · Tasa base', valor: 0 }];
    }

    return this.tipoCambioStore.tiposCambioSelector()
      .filter((tipo) => tipo.monedaOrigen === this.monedaPago() && tipo.monedaDestino === 'MXN')
      .map((tipo) => ({
        etiqueta: `${tipo.monedaOrigen} → ${tipo.monedaDestino} · ${tipo.tipoCambio.toFixed(4)} · ${tipo.fecha.slice(0, 10)}`,
        valor: tipo.id,
      }));
  });

  readonly tipoCambioSeleccionado = computed(() =>
    this.opcionesTipoCambio().find((opcion) => opcion.valor === this.idTipoCambioPago()) ?? null,
  );

  readonly tipoCambioPago = computed(() => {
    if (this.monedaPago() === 'MXN') return 1;
    const seleccionado = this.tipoCambioStore.tiposCambioSelector()
      .find((tipo) => tipo.id === this.idTipoCambioPago());
    return seleccionado?.tipoCambio ?? 0;
  });

  readonly formulario = computed<IAplicacionCobroFormulario>(() => ({
    idCliente: this.clienteId(),
    fechaCobro: this.fechaCobro(),
    monedaPago: this.monedaPago(),
    idTipoCambioPago: this.idTipoCambioPago(),
    tipoCambioPago: this.tipoCambioPago(),
    importeCobro: this.importeCobro(),
    formaPago: this.formaPago(),
    referencia: this.referencia(),
    cuentaBancaria: this.cuentaBancaria(),
    observaciones: this.observaciones(),
    lineas: this.lineas(),
  }));

  readonly resumen = computed(() => calcularResumenAplicacionCobro(this.formulario()));
  readonly lineasIncluidas = computed(() => this.resumen().lineas.filter((linea) => linea.incluida));
  readonly errores = computed(() => this.servicio.validar(this.formulario(), this.resumen()));
  readonly puedeGuardar = computed(() => this.errores().length === 0);

  constructor() {
    this.breadcrumb.configurar([
      { etiqueta: 'Tesorería', llave: 'tesoreria', deshabilitado: true },
      { etiqueta: 'Cuentas por cobrar', llave: 'cuentas-por-cobrar', deshabilitado: true },
      { etiqueta: 'Aplicar cobro', llave: 'aplicar-cobro', deshabilitado: true },
    ]);

    effect(() => {
      const opciones = this.opcionesTipoCambio();
      const seleccionado = this.idTipoCambioPago();

      if (opciones.length && !opciones.some((opcion) => opcion.valor === seleccionado)) {
        this.idTipoCambioPago.set(opciones[0].valor);
        untracked(() => this.recalcularAutomatico());
      }
    });

    void this.tipoCambioStore.obtenerParaSelector();
    this.reiniciar();
  }

  seleccionarCliente(valor: string): void {
    this.clienteId.set(valor);
    this.lineas.set(this.servicio.crearLineas(valor));
    this.recalcularAutomatico();
  }

  cambiarFechaCobro(valor: Date | null): void {
    this.fechaCobro.set(valor ?? new Date());
  }

  cambiarMonedaPago(valor: string): void {
    const importeBase = redondearImporte(this.importeCobro() * (this.tipoCambioPago() || 1));

    this.monedaPago.set(valor);
    const primeraOpcion = this.opcionesTipoCambio()[0] ?? null;
    this.idTipoCambioPago.set(primeraOpcion?.valor ?? null);

    const nuevoTipoCambio = this.tipoCambioPago();
    if (nuevoTipoCambio > 0) {
      this.importeCobro.set(redondearImporte(importeBase / nuevoTipoCambio));
    }
    this.recalcularAutomatico();
  }

  cambiarImporteCobro(valor: number | null): void {
    this.importeCobro.set(redondearImporte(valor ?? 0));
    this.recalcularAutomatico();
  }

  cambiarTipoCambioPago(valor: number | null): void {
    this.idTipoCambioPago.set(valor);
    this.recalcularAutomatico();
  }

  cambiarInclusion(id: string, incluida: boolean): void {
    const linea = this.lineas().find((item) => item.id === id);
    if (!linea) return;

    const restante = redondearImporte(Math.max(
      this.formulario().importeCobro - this.resumen().importeAplicado,
      0,
    ));
    const maximo = calcularLineaAplicacionCobro(linea, this.formulario()).importeMaximo;
    const importeAplicado = incluida ? redondearImporte(Math.min(maximo, restante)) : 0;

    this.lineas.update((lineas) => lineas.map((item) => (
      item.id === id ? { ...item, incluida, importeAplicado } : item
    )));
  }

  cambiarImporteLinea(id: string, valor: number | null): void {
    this.lineas.update((lineas) => lineas.map((linea) => (
      linea.id === id
        ? { ...linea, importeAplicado: redondearImporte(valor ?? 0) }
        : linea
    )));
  }

  aplicarAutomaticamente(): void {
    this.recalcularAutomatico();
  }

  limpiarImportes(): void {
    this.lineas.update((lineas) => lineas.map((linea) => ({
      ...linea,
      incluida: false,
      importeAplicado: 0,
    })));
  }

  etiquetaEstadoLinea(estado: EstadoLineaAplicacionCobro): string {
    if (estado === 'liquidada') return 'Liquidada';
    if (estado === 'parcial') return 'Parcial';
    return 'Pendiente';
  }

  severidadEstadoLinea(estado: EstadoLineaAplicacionCobro): 'success' | 'info' | 'warn' {
    if (estado === 'liquidada') return 'success';
    if (estado === 'parcial') return 'warn';
    return 'info';
  }

  guardar(): void {
    if (!this.puedeGuardar()) return;

    const solicitud = this.servicio.construirSolicitud(this.formulario(), this.resumen());

    if (this.resumen().saldoPorAplicar > 0.01) {
      this.confirmacion.mostrar({
        titulo: 'Queda saldo por aplicar',
        mensaje: `Quedan ${this.resumen().saldoPorAplicar.toFixed(2)} ${this.monedaPago()} sin asignar. ¿Deseas guardar la aplicación así?`,
        tipo: 'advertencia',
        textoAceptar: 'Guardar así',
        textoCancelar: 'Seguir aplicando',
        alConfirmar: () => this.registrar(solicitud),
      });
      return;
    }

    this.registrar(solicitud);
  }

  cancelar(): void {
    this.confirmacion.mostrar({
      titulo: '¿Descartar la aplicación?',
      mensaje: 'Se perderán los importes capturados. ¿Deseas continuar?',
      tipo: 'peligro',
      textoAceptar: 'Descartar',
      textoCancelar: 'Seguir editando',
      alConfirmar: () => this.reiniciar(),
    });
  }

  private registrar(solicitud: ReturnType<AplicacionCobroServicio['construirSolicitud']>): void {
    this.servicio.guardar(solicitud);
    this.mensajes.add({
      severity: 'success',
      summary: 'Aplicación de cobro guardada',
      detail: `${solicitud.aplicaciones.length} ${solicitud.aplicaciones.length === 1 ? 'factura aplicada' : 'facturas aplicadas'} por ${solicitud.importeCobro.toFixed(2)} ${solicitud.monedaPago}.`,
    });
  }

  private recalcularAutomatico(): void {
    this.lineas.set(this.servicio.aplicarAutomaticamente(this.formulario()));
  }

  private reiniciar(): void {
    this.clienteId.set('1');
    this.fechaCobro.set(new Date());
    this.monedaPago.set('MXN');
    this.idTipoCambioPago.set(0);
    this.importeCobro.set(20000);
    this.formaPago.set('03');
    this.referencia.set('TRF-2026-001284');
    this.cuentaBancaria.set('BBVA-MXN');
    this.observaciones.set('Transferencia recibida del cliente.');
    this.lineas.set(this.servicio.crearLineas('1'));
    this.recalcularAutomatico();
  }
}

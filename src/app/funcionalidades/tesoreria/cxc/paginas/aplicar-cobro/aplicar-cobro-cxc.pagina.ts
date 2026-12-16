import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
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
  private readonly route = inject(ActivatedRoute);

  readonly clienteId = signal('1');
  readonly fechaCobro = signal(new Date());
  readonly monedaPago = signal('MXN');
  readonly idTipoCambioPago = signal<number | null>(0);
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

  readonly importeCobro = computed(() =>
    redondearImporte(
      this.lineas().reduce((total, linea) => total + (linea.incluida ? linea.importeAplicado : 0), 0),
    ),
  );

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
      }
    });

    void this.tipoCambioStore.obtenerParaSelector();
    const clienteId = this.route.snapshot.queryParamMap.get('clienteId');
    const inicial = clienteId && this.clientes.some((c) => c.valor === clienteId) ? clienteId : '1';
    this.reiniciar(inicial);
  }

  seleccionarCliente(valor: string): void {
    this.clienteId.set(valor);
    this.lineas.set(this.servicio.crearLineas(valor));
  }

  cambiarFechaCobro(valor: Date | null): void {
    this.fechaCobro.set(valor ?? new Date());
  }

  cambiarMonedaPago(valor: string): void {
    const tipoCambioAnterior = this.tipoCambioPago();
    const monedaAnterior = this.monedaPago();

    this.monedaPago.set(valor);
    const primeraOpcion = this.opcionesTipoCambio()[0] ?? null;
    this.idTipoCambioPago.set(primeraOpcion?.valor ?? null);

    const nuevoTipoCambio = this.tipoCambioPago();
    if (monedaAnterior !== valor && tipoCambioAnterior > 0 && nuevoTipoCambio > 0) {
      const factor = tipoCambioAnterior / nuevoTipoCambio;
      this.lineas.update((lineas) =>
        lineas.map((linea) => ({
          ...linea,
          importeAplicado: linea.importeAplicado > 0 ? redondearImporte(linea.importeAplicado * factor) : 0,
        })),
      );
    }

    this.normalizarImportes();
  }

  cambiarTipoCambioPago(valor: number | null): void {
    this.idTipoCambioPago.set(valor);
    this.normalizarImportes();
  }

  private normalizarImportes(): void {
    this.lineas.update((lineas) =>
      lineas.map((linea) => {
        if (!linea.incluida || linea.importeAplicado <= 0) return linea;
        const maximo = calcularLineaAplicacionCobro(
          { ...linea, incluida: true, importeAplicado: 0 },
          this.formulario(),
        ).importeMaximo;
        const importeAplicado = redondearImporte(Math.min(linea.importeAplicado, maximo));
        return { ...linea, incluida: importeAplicado > 0, importeAplicado };
      }),
    );
  }

  cambiarInclusion(id: string, incluida: boolean): void {
    const linea = this.lineas().find((item) => item.id === id);
    if (!linea) return;

    const maximo = incluida
      ? calcularLineaAplicacionCobro({ ...linea, incluida: true, importeAplicado: 0 }, this.formulario()).importeMaximo
      : 0;

    this.lineas.update((lineas) => lineas.map((item) => (
      item.id === id ? { ...item, incluida, importeAplicado: incluida ? maximo : 0 } : item
    )));
  }

  cambiarImporteLinea(id: string, valor: number | null): void {
    const importe = redondearImporte(Math.max(valor ?? 0, 0));
    this.lineas.update((lineas) => lineas.map((linea) => (
      linea.id === id
        ? { ...linea, incluida: importe > 0, importeAplicado: importe }
        : linea
    )));
  }

  aplicarAutomaticamente(): void {
    this.lineas.set(this.servicio.aplicarAutomaticamente(this.formulario()));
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

  private reiniciar(clienteId = '1'): void {
    this.clienteId.set(clienteId);
    this.fechaCobro.set(new Date());
    this.monedaPago.set('MXN');
    this.idTipoCambioPago.set(0);
    this.formaPago.set('03');
    this.referencia.set('TRF-2026-001284');
    this.cuentaBancaria.set('BBVA-MXN');
    this.observaciones.set('Transferencia recibida del cliente.');
    this.lineas.set(this.servicio.crearLineas(clienteId));
  }
}

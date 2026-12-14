import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DialogoConfirmacionServicio, EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import {
  CLIENTES_NOTA_CARGO,
  FOLIO_NOTA_CARGO,
  OPCIONES_CONCEPTO_MOVIMIENTO_NOTA_CARGO,
  OPCIONES_IMPUESTO_NOTA_CARGO,
  OPCIONES_MONEDA_NOTA_CARGO,
  OPCIONES_OBJETO_IMP_NOTA_CARGO,
  OPCIONES_PRODUCTO_NOTA_CARGO,
  OPCIONES_TIPO_DESCUENTO_NOTA_CARGO,
  OPCIONES_TIPO_FACTOR_NOTA_CARGO,
  OPCIONES_UNIDAD_NOTA_CARGO,
  SERIE_NOTA_CARGO,
} from '@funcionalidades/tesoreria/cxc/modelos/nota-cargo-catalogos';
import { calcularResumenFactura } from '@funcionalidades/tesoreria/cxc/modelos/factura-formulario.interface';
import {
  INotaCargoFormulario,
  IResumenNotaCargo,
} from '@funcionalidades/tesoreria/cxc/modelos/nota-cargo-formulario.interface';
import { NotaCargoCxcServicio } from '@funcionalidades/tesoreria/cxc/servicios/nota-cargo-cxc.servicio';
import { PIcon } from '@primeicons/angular';
import { MessageService } from 'primeng/api';
import { ButtonDirective } from 'primeng/button';
import { ControlPartidasCxc } from '../compartido/control-partidas-cxc';
import { FacturaImpuestosDrawerComponente } from '../crear-factura/componentes/impuestos-drawer/impuestos-drawer.componente';
import { FacturaPartidasComponente } from '../crear-factura/componentes/partidas/partidas.componente';
import { FacturaResumenComponente } from '../crear-factura/componentes/resumen/resumen.componente';
import { FacturaValidacionComponente } from '../crear-factura/componentes/validacion/validacion.componente';
import { NotaCargoDatosGeneralesComponente } from './componentes/datos-generales/datos-generales.componente';

@Component({
  selector: 'app-crear-nota-cargo-cxc-pagina',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './crear-nota-cargo-cxc.pagina.html',
  styleUrl: './crear-nota-cargo-cxc.pagina.scss',
  imports: [
    ButtonDirective,
    EncabezadoPaginaComponente,
    FacturaImpuestosDrawerComponente,
    FacturaPartidasComponente,
    FacturaResumenComponente,
    FacturaValidacionComponente,
    NotaCargoDatosGeneralesComponente,
    PIcon,
  ],
})
export class CrearNotaCargoCxcPagina extends ControlPartidasCxc {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  private readonly mensajes = inject(MessageService);
  private readonly notaCargoServicio = inject(NotaCargoCxcServicio);

  readonly clienteId = signal('');
  readonly conceptoMovimientoId = signal('');
  readonly moneda = signal('MXN');
  readonly tipoCambio = signal(1);
  readonly serie = signal(SERIE_NOTA_CARGO);
  readonly folio = signal(FOLIO_NOTA_CARGO);
  readonly fechaDocumento = signal(new Date());
  readonly fechaVencimiento = signal<Date | null>(null);
  readonly observaciones = signal('');

  readonly clientes = CLIENTES_NOTA_CARGO;
  readonly opcionesConceptoMovimiento = OPCIONES_CONCEPTO_MOVIMIENTO_NOTA_CARGO;
  readonly opcionesMoneda = OPCIONES_MONEDA_NOTA_CARGO;
  readonly opcionesProducto = OPCIONES_PRODUCTO_NOTA_CARGO;
  readonly opcionesUnidad = OPCIONES_UNIDAD_NOTA_CARGO;
  readonly opcionesTipoDescuento = OPCIONES_TIPO_DESCUENTO_NOTA_CARGO;
  readonly opcionesObjetoImp = OPCIONES_OBJETO_IMP_NOTA_CARGO;
  readonly opcionesImpuesto = OPCIONES_IMPUESTO_NOTA_CARGO;
  readonly opcionesTipoFactor = OPCIONES_TIPO_FACTOR_NOTA_CARGO;

  readonly formulario = computed<INotaCargoFormulario>(() => ({
    idCliente: this.clienteId(),
    idConceptoMovimiento: this.conceptoMovimientoId(),
    idMoneda: this.moneda(),
    moneda: this.moneda(),
    tipoCambio: this.tipoCambio(),
    serie: this.serie(),
    folio: this.folio(),
    fechaDocumento: this.fechaDocumento(),
    fechaVencimiento: this.fechaVencimiento(),
    observaciones: this.observaciones(),
    partidas: this.partidas(),
  }));

  readonly resumen = computed<IResumenNotaCargo>(() => calcularResumenFactura(this.partidas(), this.tipoCambio()));
  readonly errores = computed<string[]>(() => this.notaCargoServicio.validar(this.formulario()));
  readonly puedeGuardar = computed(() => this.errores().length === 0);

  constructor() {
    super();
    this.breadcrumb.configurar([
      { etiqueta: 'Tesoreria', llave: 'tesoreria', deshabilitado: true },
      { etiqueta: 'Cuentas por cobrar', llave: 'cuentas-por-cobrar', deshabilitado: true },
      { etiqueta: 'Documentos', llave: 'documentos', ruta: '/app/tesoreria/cuentas-por-cobrar/documentos' },
      { etiqueta: 'Nueva nota de cargo', llave: 'nueva-nota-cargo', deshabilitado: true },
    ]);
  }

  cambiarMoneda(valor: string): void {
    this.moneda.set(valor);
    this.tipoCambio.set(valor === 'USD' ? 18.4 : 1);
  }

  cambiarFechaDocumento(valor: Date | null): void {
    this.fechaDocumento.set(valor ?? new Date());
  }

  guardar(): void {
    if (!this.puedeGuardar()) return;

    const documento = this.notaCargoServicio.construirBorrador(
      this.formulario(),
      this.partidasCalculadas(),
      this.resumen()
    );

    this.mensajes.add({
      severity: 'success',
      summary: 'Nota de cargo guardada',
      detail: `${documento.serie} · ${documento.folio} quedó en borrador.`,
    });
  }

  cancelar(): void {
    this.confirmacion.mostrar({
      titulo: '¿Descartar la nota de cargo?',
      mensaje: 'Se perderán los datos capturados. ¿Deseas continuar?',
      tipo: 'peligro',
      textoAceptar: 'Descartar',
      textoCancelar: 'Seguir editando',
      alConfirmar: () => this.reiniciar(),
    });
  }

  private reiniciar(): void {
    this.reiniciarPartidas();
    this.clienteId.set('');
    this.conceptoMovimientoId.set('');
    this.moneda.set('MXN');
    this.tipoCambio.set(1);
    this.serie.set(SERIE_NOTA_CARGO);
    this.folio.set(FOLIO_NOTA_CARGO);
    this.fechaDocumento.set(new Date());
    this.fechaVencimiento.set(null);
    this.observaciones.set('');
  }
}

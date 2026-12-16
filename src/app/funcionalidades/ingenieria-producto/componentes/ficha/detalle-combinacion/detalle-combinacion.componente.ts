import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal, untracked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente, AvisoInformativoComponente } from '@compartido/componentes';
import {
  ETIQUETAS_ESTADO_COMBINACION,
  IMPORTE_MAXIMO_COMBINACION,
  INTERVALO_CENTRAL_MAXIMO,
  PORCENTAJE_CENTRAL_MAXIMO,
  PORCENTAJE_PUNTO_MAXIMO,
  PORCENTAJE_PUNTO_MINIMO,
  SEVERIDAD_ESTADO_COMBINACION,
} from '../../../constantes/ingenieria-producto.constantes';
import { AccionDetalle, ICombinacion, IConsumoPiezaDetalle, IDetalleCombinacion, IDetallePiezaCombinacion, IGrupoDetalle, IGuardarDetalle, ITamanoPiezaDetalle } from '../../../modelos/combinacion.interface';
import { IPiezaModelo } from '../../../modelos/pieza-modelo.interface';
import { claveImporte } from '../../../utilidades/combinacion.utilidades';
import {
  avisosPrecosto,
  textoTiposCambio,
  renglonesImporte,
  textoCosto,
  textoImportesPrecosto,
  textoMaterialesPrecosto,
  textoPrecio,
  textoTotalPrecosto,
} from '../../../utilidades/precosto.utilidades';
import { IPrecostoCombinacion, IRenglonPrecosto, PRECOSTO_VACIO } from '../../../modelos/precosto.interface';
import { AlternarPrecostoComponente } from '../../comunes/alternar-precosto/alternar-precosto.componente';
import { IOpcionesDetalleCombinacion } from '../../../modelos/opciones-ficha.interface';

@Component({
  selector: 'app-detalle-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, DecimalPipe, FormsModule, PIcon, ButtonDirective, Checkbox, Dialog, InputNumber, InputText, Select, Tabs, TabList, Tab, TabPanels, TabPanel, Tag, EtiquetaFormularioComponente, AlternarPrecostoComponente],
  templateUrl: './detalle-combinacion.componente.html',
})
export class DetalleCombinacionComponente {
  readonly combinaciones = input.required<ICombinacion[]>();
  readonly combinacion = input<ICombinacion | null>(null);
  readonly codigosConGuiones = input.required<Map<number, string>>();
  readonly piezasModelo = input.required<IPiezaModelo[]>();
  readonly opciones = input.required<IOpcionesDetalleCombinacion>();
  readonly tallas = input.required<string[]>();
  readonly tallaBase = input('');
  readonly tallasProcesadas = input<string[]>([]);
  readonly modeloEditable = input(false);
  readonly procesando = input(false);
  readonly mostrarPrecosto = input(true);
  readonly precosto = input<IPrecostoCombinacion | null>(null);
  readonly detalle = input.required<IDetalleCombinacion>();
  readonly grupos = input.required<IGrupoDetalle[]>();
  readonly hayCambios = input(false);
  readonly erroresImporte = input<string[]>([]);
  readonly consumos = input<IConsumoPiezaDetalle[]>([]);
  readonly tamanos = input<ITamanoPiezaDetalle[]>([]);
  readonly avisoCopia = input<string | null>(null);
  readonly errorImporte = input<string | null>(null);
  readonly dialogoCentral = input(false);
  readonly errorCentral = input<string | null>(null);

  readonly seleccionar = output<number>();
  readonly alternarPrecosto = output<void>();
  readonly editar = output<AccionDetalle>();
  readonly guardar = output<IGuardarDetalle>();

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
  protected readonly porcentajeMinimo = PORCENTAJE_PUNTO_MINIMO;
  protected readonly porcentajeMaximo = PORCENTAJE_PUNTO_MAXIMO;
  protected readonly porcentajeCentralMaximo = PORCENTAJE_CENTRAL_MAXIMO;
  protected readonly intervaloMaximo = INTERVALO_CENTRAL_MAXIMO;
  protected readonly importeMaximo = IMPORTE_MAXIMO_COMBINACION;

  protected readonly nuevoDepartamento = signal<number | null>(null);
  protected readonly nuevoCentro = signal<number | null>(null);
  protected readonly nuevoImporte = signal<number | null>(null);

  protected readonly subpaso = signal('materiales');
  protected readonly porcentajeCentral = signal<number | null>(2);
  protected readonly intervaloCentral = signal<number | null>(1);

  protected readonly dialogoCopia = signal(false);
  protected readonly idOrigenCopia = signal<number | null>(null);

  protected readonly opcionesCombinacion = computed(() => this.combinaciones().map((combinacion) => ({
    etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado],
    valor: combinacion.id,
  })));

  protected readonly editable = computed(() => this.modeloEditable() && this.combinacion()?.estado === 'borrador');
  protected readonly textoSoloLectura = computed(() => {
    if (!this.modeloEditable()) {
      return 'El modelo no está en edición: el detalle es de solo lectura.';
    }
    return this.combinacion()?.estado === 'obsoleta'
      ? 'La combinación está obsoleta (solo lectura). Su detalle se conserva como referencia.'
      : 'La combinación está liberada (solo lectura). Pásala a borrador en el paso 4; al liberarla otra vez sube la versión si hay cambios.';
  });

  protected readonly opcionesOrigen = computed(() => this.combinaciones()
    .filter((combinacion) => combinacion.id !== this.combinacion()?.id)
    .map((combinacion) => {
      const conMaterial = combinacion.detalle.piezas.some((pieza) => pieza.codigoMaterial);
      return {
        etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado] + (conMaterial ? '' : ' · sin materiales'),
        valor: combinacion.id,
        deshabilitada: !conMaterial,
      };
    }));

  private readonly catalogoPiezas = computed(() => new Map(this.opciones().piezas.map((pieza) => [pieza.id!, pieza])));
  private readonly precostoVigente = computed(() => this.precosto() ?? PRECOSTO_VACIO);

  protected readonly materialesPrecosto = computed(() => textoMaterialesPrecosto(this.precostoVigente()));
  protected readonly importesPrecosto = computed(() => textoImportesPrecosto(this.precostoVigente()));
  protected readonly preciosPieza = computed(() => new Map<number, IRenglonPrecosto>(this.precostoVigente().renglones.map((renglon) => [renglon.idPiezaModelo, renglon])));
  protected readonly totalPrecosto = computed(() => textoTotalPrecosto(this.precostoVigente()));
  protected readonly avisosPrecosto = computed(() => avisosPrecosto(this.precostoVigente()));
  protected readonly tiposCambioPrecosto = computed(() => textoTiposCambio(this.precostoVigente()));

  protected readonly opcionesDepartamento = computed(() => this.opciones().departamentos
    .filter((departamento) => departamento.activo && departamento.id !== undefined)
    .map((departamento) => ({ etiqueta: departamento.codigo + ' · ' + departamento.descripcion, valor: departamento.id! })));
  protected readonly opcionesCentroCosto = computed(() => this.opciones().centrosCostos
    .filter((centro) => centro.activo && centro.id !== undefined)
    .map((centro) => ({ etiqueta: centro.codigo + ' · ' + centro.descripcion, valor: centro.id! })));
  protected readonly filasImporte = computed(() => {
    const renglones = renglonesImporte(this.detalle().importes, this.opciones().departamentos, this.opciones().centrosCostos);
    return renglones.map((renglon, indice) => ({ ...renglon, indice, clave: claveImporte(renglon) }));
  });

  protected readonly pendientes = computed(() => this.detalle().piezas.filter((pieza) => !pieza.codigoMaterial).length);

  protected readonly filasTamanos = computed(() => this.tamanos().map((tamano) => ({
    ...tamano,
    nombre: this.nombrePieza(tamano.idPiezaModelo),
    tallasMaterial: tamano.tallasMaterial.map((talla) => ({ etiqueta: talla, valor: talla })),
  })));

  protected readonly filasConsumo = computed(() => this.consumos().map((fila) => ({
    nombre: this.nombrePieza(fila.idPiezaModelo),
    consumo: fila.consumo,
    tallas: fila.consumos,
  })));

  constructor() {
    effect(() => {
      this.detalle().importes.length;
      untracked(() => {
        this.nuevoCentro.set(null);
        this.nuevoImporte.set(null);
      });
    });
  }

  protected textoPrecioPieza(idPiezaModelo: number): string {
    const renglon = this.preciosPieza().get(idPiezaModelo);
    if (!renglon || renglon.estado === 'sin-material') {
      return '';
    }
    if (renglon.estado === 'sin-precio') {
      return 'Material sin precio';
    }
    if (renglon.estado === 'sin-factor') {
      return 'Precio ' + textoPrecio(renglon) + ' · falta el factor de compra a consumo';
    }
    return 'Precio ' + textoPrecio(renglon) + ' · costo por par ' + textoCosto(renglon);
  }

  nombrePieza(idPiezaModelo: number): string {
    const piezaModelo = this.piezasModelo().find((item) => item.id === idPiezaModelo);
    const pieza = this.catalogoPiezas().get(piezaModelo?.idPieza ?? 0);
    return pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Pieza ' + idPiezaModelo;
  }

  protected seProcesa(talla: string): boolean {
    return this.tallasProcesadas().includes(talla);
  }

  protected etiquetaConcepto(idPieza: number): string {
    const pieza = this.catalogoPiezas().get(idPieza);
    return pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Concepto ' + idPieza;
  }

  protected detallePieza(idPiezaModelo: number): IDetallePiezaCombinacion | undefined {
    return this.detalle().piezas.find((pieza) => pieza.idPiezaModelo === idPiezaModelo);
  }

  protected fijarMaterialGeneral(piezas: IPiezaModelo[], codigoMaterial: string | null): void {
    this.editar.emit({ tipo: 'material-grupo', idsPiezaModelo: piezas.map((pieza) => pieza.id), codigoMaterial });
  }

  protected actualizarPieza(idPiezaModelo: number, cambios: Partial<IDetallePiezaCombinacion>): void {
    this.editar.emit({ tipo: 'pieza', idPiezaModelo, cambios });
  }

  protected actualizarConcepto(idPieza: number, texto: string): void {
    this.editar.emit({ tipo: 'concepto', idPieza, texto });
  }

  protected actualizarTamano(idPiezaModelo: number, punto: number, valor: string | null): void {
    this.editar.emit({ tipo: 'tamano', idPiezaModelo, punto, valor });
  }

  protected actualizarPorcentaje(punto: number, valor: number | null): void {
    this.editar.emit({ tipo: 'porcentaje', punto, valor });
  }

  protected agregarImporte(): void {
    this.editar.emit({ tipo: 'agregar-importe', idDepartamento: this.nuevoDepartamento(), idCentroCosto: this.nuevoCentro(), importe: this.nuevoImporte() });
  }

  protected actualizarImporte(indice: number, valor: number | null): void {
    this.editar.emit({ tipo: 'importe', indice, valor });
  }

  protected quitarImporte(indice: number): void {
    this.editar.emit({ tipo: 'quitar-importe', indice });
  }

  protected abrirCentral(): void {
    this.editar.emit({ tipo: 'abrir-central' });
  }

  protected cerrarCentral(): void {
    this.editar.emit({ tipo: 'cerrar-central' });
  }

  protected aplicarCentral(): void {
    this.editar.emit({ tipo: 'aplicar-central', porcentaje: this.porcentajeCentral(), intervalo: this.intervaloCentral() });
  }

  protected descartar(): void {
    this.editar.emit({ tipo: 'descartar' });
  }

  protected abrirCopia(): void {
    this.idOrigenCopia.set(null);
    this.dialogoCopia.set(true);
  }

  protected aplicarCopia(): void {
    const idOrigen = this.idOrigenCopia();
    if (idOrigen !== null) {
      this.editar.emit({ tipo: 'copiar', idOrigen });
      this.dialogoCopia.set(false);
    }
  }

  protected emitirGuardar(): void {
    const combinacion = this.combinacion();
    if (combinacion && !this.erroresImporte().length) {
      this.guardar.emit({ idCombinacion: combinacion.id, detalle: this.detalle() });
    }
  }
}

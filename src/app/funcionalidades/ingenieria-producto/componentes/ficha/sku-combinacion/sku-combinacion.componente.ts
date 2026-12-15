import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { ETIQUETAS_ESTADO_COMBINACION, LARGO_MAXIMO_EQUIVALENCIA, LARGO_MAXIMO_SKU } from '../../../constantes/ingenieria-producto.constantes';
import { ICombinacion, IEquivalenciaCombinacion } from '../../../modelos/combinacion.interface';
import { ICorrida } from '../../../modelos/corrida.interface';
import { equivalenciaCombinacion, limpiarSku, skuDuplicados, valoresEquivalencia } from '../../../utilidades/combinacion.utilidades';
import { tallasCorrida } from '../../../utilidades/corrida.utilidades';

export interface IGuardarSku {
  idCombinacion: number;
  sku: Record<number, string>;
  equivalencia: IEquivalenciaCombinacion | null;
}

@Component({
  selector: 'app-sku-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, ButtonDirective, InputText, Select, EtiquetaFormularioComponente],
  templateUrl: './sku-combinacion.componente.html',
})
export class SkuCombinacionComponente {
  readonly combinaciones = input.required<ICombinacion[]>();
  readonly combinacion = input<ICombinacion | null>(null);
  readonly codigosConGuiones = input.required<Map<number, string>>();
  readonly corrida = input<ICorrida | null>(null);
  readonly puntosProcesados = input<number[]>([]);
  readonly modeloEditable = input(false);
  readonly procesando = input(false);

  readonly seleccionar = output<number>();
  readonly guardar = output<IGuardarSku>();

  protected readonly largoMaximo = LARGO_MAXIMO_SKU;
  protected readonly largoEquivalencia = LARGO_MAXIMO_EQUIVALENCIA;
  protected readonly tallas = computed(() => tallasCorrida(this.corrida()));
  protected readonly tallaBase = computed(() => this.corrida()?.tallaBase ?? '');
  protected readonly sku = linkedSignal<Record<number, string>>(() => ({ ...(this.combinacion()?.sku ?? {}) }));
  protected readonly equivalencia = linkedSignal<IEquivalenciaCombinacion | null>(() => {
    const actual = this.combinacion() ? equivalenciaCombinacion(this.combinacion()!.detalle) : null;
    return actual ? structuredClone(actual) : null;
  });

  protected readonly opcionesCombinacion = computed(() => this.combinaciones().map((combinacion) => ({
    etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado],
    valor: combinacion.id,
  })));
  protected readonly opcionesSistema = computed(() => (this.corrida()?.equivalencias ?? []).map((sistema) => ({
    etiqueta: sistema.codigo + ' · ' + sistema.descripcion,
    valor: sistema.id,
  })));
  protected readonly editable = computed(() => this.modeloEditable() && this.combinacion()?.estado === 'borrador');
  protected readonly procesados = computed(() => new Set(this.puntosProcesados()));
  protected readonly capturados = computed(() => this.puntosProcesados().filter((punto) => this.sku()[punto]?.trim()).length);
  protected readonly repetidos = computed(() => new Set(skuDuplicados(this.combinaciones(), this.combinacion()?.id ?? 0, this.sku())));
  protected readonly hayCambios = computed(() => {
    const combinacion = this.combinacion();
    if (!combinacion) {
      return false;
    }
    return JSON.stringify(limpiarSku(this.sku())) !== JSON.stringify(limpiarSku(combinacion.sku))
      || JSON.stringify(this.equivalencia()) !== JSON.stringify(equivalenciaCombinacion(combinacion.detalle));
  });

  protected seProcesa(punto: number): boolean {
    return this.procesados().has(punto);
  }

  protected fijar(punto: number, valor: string): void {
    this.sku.update((actual) => ({ ...actual, [punto]: valor.toUpperCase() }));
  }

  protected repetido(punto: number): boolean {
    const valor = this.sku()[punto]?.trim().toUpperCase();
    return !!valor && this.repetidos().has(valor);
  }

  protected elegirSistema(idSistema: number | null): void {
    const sistema = this.corrida()?.equivalencias.find((item) => item.id === idSistema);
    this.equivalencia.set(sistema
      ? { tipo: 'equivalencia', idPiezaModelo: null, idSistemaCorrida: sistema.id, valores: valoresEquivalencia(this.tallas(), sistema.valores) }
      : null);
  }

  protected capturarManual(): void {
    this.equivalencia.set({ tipo: 'equivalencia', idPiezaModelo: null, idSistemaCorrida: null, valores: valoresEquivalencia(this.tallas(), {}) });
  }

  protected fijarEquivalencia(punto: number, valor: string): void {
    this.equivalencia.update((actual) => (actual ? { ...actual, valores: { ...actual.valores, [punto]: valor.trim() || null } } : actual));
  }

  protected emitirGuardar(): void {
    const combinacion = this.combinacion();
    if (combinacion && !this.repetidos().size) {
      this.guardar.emit({ idCombinacion: combinacion.id, sku: this.sku(), equivalencia: this.equivalencia() });
    }
  }
}

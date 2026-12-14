import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { ETIQUETAS_ESTADO_COMBINACION, LARGO_MAXIMO_SKU } from '../../../constantes/ingenieria-producto.constantes';
import { ICombinacion } from '../../../modelos/combinacion.interface';
import { skuDuplicados } from '../../../utilidades/combinacion.utilidades';

export interface IGuardarSku {
  idCombinacion: number;
  sku: Record<string, string>;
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
  readonly tallas = input.required<string[]>();
  readonly tallaBase = input('');
  readonly tallasProcesadas = input<string[]>([]);
  readonly modeloEditable = input(false);
  readonly procesando = input(false);

  readonly seleccionar = output<number>();
  readonly guardar = output<IGuardarSku>();

  protected readonly largoMaximo = LARGO_MAXIMO_SKU;
  protected readonly sku = linkedSignal<Record<string, string>>(() => ({ ...(this.combinacion()?.sku ?? {}) }));

  protected readonly opcionesCombinacion = computed(() => this.combinaciones().map((combinacion) => ({
    etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado],
    valor: combinacion.id,
  })));
  protected readonly editable = computed(() => this.modeloEditable() && this.combinacion()?.estado === 'borrador');
  protected readonly capturados = computed(() => this.tallasProcesadas().filter((talla) => this.sku()[talla]?.trim()).length);
  protected readonly repetidos = computed(() => new Set(skuDuplicados(this.combinaciones(), this.combinacion()?.id ?? 0, this.sku())));
  protected readonly hayCambios = computed(() => JSON.stringify(this.limpio(this.sku())) !== JSON.stringify(this.limpio(this.combinacion()?.sku ?? {})));

  protected seProcesa(talla: string): boolean {
    return this.tallasProcesadas().includes(talla);
  }

  protected fijar(talla: string, valor: string): void {
    this.sku.update((actual) => ({ ...actual, [talla]: valor.toUpperCase() }));
  }

  protected repetido(talla: string): boolean {
    const valor = this.sku()[talla]?.trim().toUpperCase();
    return !!valor && this.repetidos().has(valor);
  }

  protected emitirGuardar(): void {
    const combinacion = this.combinacion();
    if (combinacion && !this.repetidos().size) {
      this.guardar.emit({ idCombinacion: combinacion.id, sku: this.sku() });
    }
  }

  private limpio(sku: Record<string, string>): Record<string, string> {
    return Object.fromEntries(Object.entries(sku).map(([talla, valor]) => [talla, valor.trim().toUpperCase()]).filter(([, valor]) => valor).sort());
  }
}

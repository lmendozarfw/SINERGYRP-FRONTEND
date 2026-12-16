import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IRenglonListaMateriales } from '../../../modelos/lista-combinaciones.interface';
import { IPrecostoCombinacion, IRenglonPrecosto } from '../../../modelos/precosto.interface';
import { avisosPrecosto, textoCosto, textoMaterialesPrecosto, textoMonto, textoPrecio, textoTiposCambio, textoTotalPrecosto } from '../../../utilidades/precosto.utilidades';

@Component({
  selector: 'app-lista-materiales-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './lista-materiales-combinacion.componente.html',
})
export class ListaMaterialesCombinacionComponente {
  readonly codigo = input.required<string>();
  readonly renglones = input.required<IRenglonListaMateriales[]>();
  readonly precosto = input<IPrecostoCombinacion | null>(null);
  readonly mostrarPrecosto = input(false);

  protected readonly piezas = computed(() => this.renglones().filter((renglon) => renglon.tipo === 'pieza'));
  protected readonly sinMaterial = computed(() => this.piezas().filter((renglon) => !renglon.material).length);
  protected readonly conPrecosto = computed(() => this.mostrarPrecosto() && this.precosto() !== null);
  protected readonly precios = computed(() => new Map<number, IRenglonPrecosto>((this.precosto()?.renglones ?? []).map((renglon) => [renglon.idPiezaModelo, renglon])));
  protected readonly total = computed(() => (this.precosto() ? textoTotalPrecosto(this.precosto()!) : '—'));
  protected readonly materiales = computed(() => (this.precosto() ? textoMaterialesPrecosto(this.precosto()!) : '—'));
  protected readonly importes = computed(() => this.precosto()?.importes ?? []);
  protected readonly avisos = computed(() => (this.precosto() ? avisosPrecosto(this.precosto()!) : []));
  protected readonly tiposCambio = computed(() => (this.precosto() ? textoTiposCambio(this.precosto()!) : ''));
  protected readonly textoPrecio = textoPrecio;
  protected readonly textoMonto = textoMonto;
  protected readonly textoCosto = textoCosto;

  protected siNo(valor: boolean | null): string {
    return valor === null ? '—' : valor ? 'Sí' : 'No';
  }
}

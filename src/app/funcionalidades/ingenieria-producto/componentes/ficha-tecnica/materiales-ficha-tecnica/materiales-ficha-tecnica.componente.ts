import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IRenglonListaMateriales } from '../../../modelos/lista-combinaciones.interface';
import { IPrecostoCombinacion, IRenglonPrecosto } from '../../../modelos/precosto.interface';
import { avisosPrecosto, textoCosto, textoMaterialesPrecosto, textoMonto, textoPrecio, textoTiposCambio, textoTotalPrecosto } from '../../../utilidades/precosto.utilidades';

@Component({
  selector: 'app-materiales-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './materiales-ficha-tecnica.componente.html',
})
export class MaterialesFichaTecnicaComponente {
  readonly renglones = input.required<IRenglonListaMateriales[]>();
  readonly precosto = input.required<IPrecostoCombinacion>();
  readonly mostrarPrecosto = input(true);

  protected readonly precios = computed(() => new Map<number, IRenglonPrecosto>(this.precosto().renglones.map((renglon) => [renglon.idPiezaModelo, renglon])));
  protected readonly totalPiezas = computed(() => this.renglones().filter((renglon) => renglon.tipo === 'pieza').length);
  protected readonly total = computed(() => textoTotalPrecosto(this.precosto()));
  protected readonly materiales = computed(() => textoMaterialesPrecosto(this.precosto()));
  protected readonly importes = computed(() => this.precosto().importes);
  protected readonly avisos = computed(() => avisosPrecosto(this.precosto()));
  protected readonly tiposCambio = computed(() => textoTiposCambio(this.precosto()));
  protected readonly textoPrecio = textoPrecio;
  protected readonly textoMonto = textoMonto;
  protected readonly textoCosto = textoCosto;

  protected siNo(valor: boolean | null): string {
    return valor === null ? '—' : valor ? 'Sí' : 'No';
  }
}

import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IPrecostoCombinacion, IRenglonPrecosto } from '../../../modelos/ficha-tecnica.interface';
import { IRenglonListaMateriales } from '../../../modelos/lista-combinaciones.interface';

@Component({
  selector: 'app-materiales-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './materiales-ficha-tecnica.componente.html',
})
export class MaterialesFichaTecnicaComponente {
  readonly renglones = input.required<IRenglonListaMateriales[]>();
  readonly precosto = input.required<IPrecostoCombinacion>();

  protected readonly precios = computed(() => new Map<number, IRenglonPrecosto>(this.precosto().renglones.map((renglon) => [renglon.idPiezaModelo, renglon])));
  protected readonly totalPiezas = computed(() => this.renglones().filter((renglon) => renglon.tipo === 'pieza').length);

  protected siNo(valor: boolean | null): string {
    return valor === null ? '—' : valor ? 'Sí' : 'No';
  }
}

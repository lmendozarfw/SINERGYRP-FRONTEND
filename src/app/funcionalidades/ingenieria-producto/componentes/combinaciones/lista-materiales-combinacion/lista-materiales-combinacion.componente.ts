import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IRenglonListaMateriales } from '../../../modelos/lista-combinaciones.interface';

@Component({
  selector: 'app-lista-materiales-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './lista-materiales-combinacion.componente.html',
})
export class ListaMaterialesCombinacionComponente {
  readonly codigo = input.required<string>();
  readonly renglones = input.required<IRenglonListaMateriales[]>();

  protected readonly piezas = computed(() => this.renglones().filter((renglon) => renglon.tipo === 'pieza'));
  protected readonly sinMaterial = computed(() => this.piezas().filter((renglon) => !renglon.material).length);

  protected siNo(valor: boolean | null): string {
    return valor === null ? '—' : valor ? 'Sí' : 'No';
  }
}

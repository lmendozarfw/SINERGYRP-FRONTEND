import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IConsumoPorTalla } from '../../../modelos/lista-combinaciones.interface';

@Component({
  selector: 'app-consumo-talla-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './consumo-talla-combinacion.componente.html',
})
export class ConsumoTallaCombinacionComponente {
  readonly consumo = input.required<IConsumoPorTalla>();
}

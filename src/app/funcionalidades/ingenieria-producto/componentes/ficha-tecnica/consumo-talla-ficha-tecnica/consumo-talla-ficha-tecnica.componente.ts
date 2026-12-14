import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IConsumoPorTalla } from '../../../modelos/lista-combinaciones.interface';

@Component({
  selector: 'app-consumo-talla-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  templateUrl: './consumo-talla-ficha-tecnica.componente.html',
})
export class ConsumoTallaFichaTecnicaComponente {
  readonly consumo = input.required<IConsumoPorTalla>();
}

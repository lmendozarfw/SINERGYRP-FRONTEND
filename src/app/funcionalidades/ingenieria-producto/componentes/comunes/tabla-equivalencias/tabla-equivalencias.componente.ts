import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { ICorrida } from '../../../modelos/corrida.interface';
import { claveTalla, generarTallas } from '../../../utilidades/corrida.utilidades';

@Component({
  selector: 'app-tabla-equivalencias',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Tag],
  templateUrl: './tabla-equivalencias.componente.html',
})
export class TablaEquivalenciasComponente {
  readonly corrida = input.required<ICorrida>();

  protected readonly tallas = computed(() => generarTallas(this.corrida()));
  protected readonly tallaBase = computed(() => claveTalla(this.corrida().tallaBase));
}

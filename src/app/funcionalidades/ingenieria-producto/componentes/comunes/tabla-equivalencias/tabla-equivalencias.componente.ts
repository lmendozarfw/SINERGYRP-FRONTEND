import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Checkbox } from 'primeng/checkbox';
import { Tag } from 'primeng/tag';
import { ICorrida } from '../../../modelos/corrida.interface';
import { claveTalla, generarTallas } from '../../../utilidades/corrida.utilidades';

@Component({
  selector: 'app-tabla-equivalencias',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Checkbox, Tag],
  templateUrl: './tabla-equivalencias.componente.html',
})
export class TablaEquivalenciasComponente {
  readonly corrida = input.required<ICorrida>();
  readonly procesadas = input<string[] | null>(null);
  readonly editableProcesar = input(false);

  readonly alternar = output<string>();

  protected readonly tallas = computed(() => generarTallas(this.corrida()));
  protected readonly tallaBase = computed(() => claveTalla(this.corrida().tallaBase));
  protected readonly conProcesar = computed(() => this.procesadas() !== null);
  protected readonly conjuntoProcesadas = computed(() => new Set(this.procesadas() ?? []));

  protected seProcesa(talla: string): boolean {
    return !this.conProcesar() || this.conjuntoProcesadas().has(talla);
  }
}

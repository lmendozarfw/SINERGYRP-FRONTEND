import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { ICorrida } from '../../../modelos/corrida.interface';
import { claveTalla, rangoCorrida, totalPuntos } from '../../../utilidades/corrida.utilidades';
import { TablaEquivalenciasComponente } from '../../comunes/tabla-equivalencias/tabla-equivalencias.componente';

@Component({
  selector: 'app-corrida-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, PIcon, Select, EtiquetaFormularioComponente, TablaEquivalenciasComponente],
  templateUrl: './corrida-modelo.componente.html',
})
export class CorridaModeloComponente {
  readonly corridas = input.required<ICorrida[]>();
  readonly idCorrida = input<number | null>(null);
  readonly editable = input(false);
  readonly procesando = input(false);

  readonly cambiarCorrida = output<number>();

  protected readonly opciones = computed(() => this.corridas()
    .filter((corrida) => corrida.utilizado === 'modelo' && (corrida.activo || corrida.id === this.idCorrida()))
    .map((corrida) => ({ etiqueta: corrida.codigo + ' · ' + corrida.descripcion, valor: corrida.id })));

  protected readonly corrida = computed(() => this.corridas().find((item) => item.id === this.idCorrida()) ?? null);

  protected readonly resumen = computed(() => {
    const corrida = this.corrida();
    if (!corrida) {
      return [];
    }
    return [
      { etiqueta: 'Rango', valor: rangoCorrida(corrida) },
      { etiqueta: 'Intervalo', valor: claveTalla(corrida.intervalo) },
      { etiqueta: 'Talla base', valor: claveTalla(corrida.tallaBase) },
      { etiqueta: 'Equivalencias', valor: String(corrida.equivalencias.length) },
      { etiqueta: 'Puntos', valor: String(totalPuntos(corrida)) },
    ];
  });

  protected alElegir(id: number | null): void {
    if (id && id !== this.idCorrida()) {
      this.cambiarCorrida.emit(id);
    }
  }
}

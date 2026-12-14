import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { ICorrida } from '../../../modelos/corrida.interface';
import { claveTalla, generarTallas, rangoCorrida, totalPuntos } from '../../../utilidades/corrida.utilidades';
import { TablaEquivalenciasComponente } from '../../comunes/tabla-equivalencias/tabla-equivalencias.componente';

@Component({
  selector: 'app-corrida-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, PIcon, ButtonDirective, Select, EtiquetaFormularioComponente, TablaEquivalenciasComponente],
  templateUrl: './corrida-modelo.componente.html',
})
export class CorridaModeloComponente {
  readonly corridas = input.required<ICorrida[]>();
  readonly idCorrida = input<number | null>(null);
  readonly editable = input(false);
  readonly procesando = input(false);
  readonly tallasProcesadas = input<string[]>([]);

  readonly cambiarCorrida = output<number>();
  readonly guardarTallas = output<string[]>();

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

  protected readonly tallas = computed(() => generarTallas(this.corrida()));
  protected readonly procesadas = linkedSignal(() => [...this.tallasProcesadas()]);
  protected readonly resumenProcesadas = computed(() => {
    const procesadas = this.tallas().filter((talla) => this.procesadas().includes(talla));
    if (!procesadas.length) {
      return 'Ninguna talla marcada';
    }
    const rango = procesadas.length === 1 ? procesadas[0] : procesadas[0] + ' a ' + procesadas[procesadas.length - 1];
    return procesadas.length + ' de ' + this.tallas().length + ' tallas · ' + rango;
  });
  protected readonly hayCambiosTallas = computed(() =>
    [...this.procesadas()].sort().join('|') !== [...this.tallasProcesadas()].sort().join('|'));

  protected alternarTalla(talla: string): void {
    this.procesadas.update((actuales) => actuales.includes(talla)
      ? actuales.filter((item) => item !== talla)
      : this.tallas().filter((item) => item === talla || actuales.includes(item)));
  }

  protected marcarTodas(): void {
    this.procesadas.set([...this.tallas()]);
  }

  protected desmarcarTodas(): void {
    this.procesadas.set([]);
  }

  protected descartarTallas(): void {
    this.procesadas.set([...this.tallasProcesadas()]);
  }

  protected emitirTallas(): void {
    if (this.procesadas().length) {
      this.guardarTallas.emit(this.tallas().filter((talla) => this.procesadas().includes(talla)));
    }
  }

  protected alElegir(id: number | null): void {
    if (id && id !== this.idCorrida()) {
      this.cambiarCorrida.emit(id);
    }
  }
}

import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { ICorrida } from '../../../modelos/corrida.interface';
import { claveTalla, puntosCorrida, rangoCorrida, tallasCorrida, tallasDePuntos } from '../../../utilidades/corrida.utilidades';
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
  readonly puntosProcesados = input<number[]>([]);

  readonly cambiarCorrida = output<number>();
  readonly guardarPuntos = output<number[]>();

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
      { etiqueta: 'Talla base', valor: corrida.tallaBase },
      { etiqueta: 'Equivalencias', valor: String(corrida.equivalencias.length) },
      { etiqueta: 'Puntos', valor: String(corrida.tallas.length) },
    ];
  });

  protected readonly tallas = computed(() => tallasCorrida(this.corrida()));
  protected readonly procesados = linkedSignal(() => [...this.puntosProcesados()]);
  protected readonly tallasMarcadas = computed(() => tallasDePuntos(this.corrida(), this.procesados()));
  protected readonly resumenProcesadas = computed(() => {
    const marcadas = this.tallasMarcadas();
    if (!marcadas.length) {
      return 'Ninguna talla marcada';
    }
    const rango = marcadas.length === 1 ? marcadas[0] : marcadas[0] + ' a ' + marcadas[marcadas.length - 1];
    return marcadas.length + ' de ' + this.tallas().length + ' tallas · ' + rango;
  });
  protected readonly hayCambiosTallas = computed(() =>
    ordenados(this.procesados()).join('|') !== ordenados(this.puntosProcesados()).join('|'));

  protected alternarTalla(talla: string): void {
    const punto = this.tallas().indexOf(talla) + 1;
    if (!punto) {
      return;
    }
    this.procesados.update((actuales) => actuales.includes(punto)
      ? actuales.filter((item) => item !== punto)
      : ordenados([...actuales, punto]));
  }

  protected marcarTodas(): void {
    this.procesados.set(puntosCorrida(this.corrida()));
  }

  protected desmarcarTodas(): void {
    this.procesados.set([]);
  }

  protected descartarTallas(): void {
    this.procesados.set([...this.puntosProcesados()]);
  }

  protected emitirTallas(): void {
    if (this.procesados().length) {
      this.guardarPuntos.emit(ordenados(this.procesados()));
    }
  }

  protected alElegir(id: number | null): void {
    if (id && id !== this.idCorrida()) {
      this.cambiarCorrida.emit(id);
    }
  }
}

function ordenados(puntos: number[]): number[] {
  return [...puntos].sort((a, b) => a - b);
}

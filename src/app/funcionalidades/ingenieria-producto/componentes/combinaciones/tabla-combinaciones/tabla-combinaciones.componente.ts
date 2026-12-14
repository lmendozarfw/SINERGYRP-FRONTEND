import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { ETIQUETAS_ESTADO_COMBINACION, SEVERIDAD_ESTADO_COMBINACION } from '../../../constantes/ingenieria-producto.constantes';
import { EstadoCaptura, IFilaCombinacion } from '../../../modelos/lista-combinaciones.interface';

const SEVERIDAD_CAPTURA: Record<EstadoCaptura, 'success' | 'warn' | 'secondary'> = {
  completo: 'success',
  parcial: 'warn',
  'sin-capturar': 'secondary',
};

@Component({
  selector: 'app-tabla-combinaciones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, PIcon, TableModule, Tag],
  templateUrl: './tabla-combinaciones.componente.html',
})
export class TablaCombinacionesComponente {
  readonly filas = input.required<IFilaCombinacion[]>();
  readonly seleccionada = input<IFilaCombinacion | null>(null);
  readonly cargando = input(false);
  readonly procesando = input(false);

  readonly seleccionar = output<IFilaCombinacion>();
  readonly abrir = output<IFilaCombinacion>();
  readonly fichaTecnica = output<IFilaCombinacion>();
  readonly eliminar = output<IFilaCombinacion>();

  protected etiquetaEstado(fila: IFilaCombinacion): string {
    return ETIQUETAS_ESTADO_COMBINACION[fila.combinacion.estado];
  }

  protected severidadEstado(fila: IFilaCombinacion): 'secondary' | 'success' | 'contrast' {
    return SEVERIDAD_ESTADO_COMBINACION[fila.combinacion.estado];
  }

  protected severidadCaptura(estado: EstadoCaptura): 'success' | 'warn' | 'secondary' {
    return SEVERIDAD_CAPTURA[estado];
  }

  protected alSeleccionar(fila: IFilaCombinacion | null): void {
    if (fila) {
      this.seleccionar.emit(fila);
    }
  }
}

import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { IFilaVersion, TipoVersion } from '../../../modelos/version.interface';

const ETIQUETAS_TIPO: Record<TipoVersion, string> = {
  modelo: 'Modelo',
  combinacion: 'Combinación',
};

@Component({
  selector: 'app-tabla-versiones',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, PIcon, TableModule, Tag],
  templateUrl: './tabla-versiones.componente.html',
})
export class TablaVersionesComponente {
  readonly filas = input.required<IFilaVersion[]>();
  readonly seleccionada = input<IFilaVersion | null>(null);
  readonly cargando = input(false);

  readonly seleccionar = output<IFilaVersion>();
  readonly abrir = output<IFilaVersion>();

  protected etiquetaTipo(fila: IFilaVersion): string {
    return ETIQUETAS_TIPO[fila.tipo];
  }

  protected numeroCambios(fila: IFilaVersion): number {
    return fila.cambios.filter((cambio) => cambio.trim()).length;
  }

  protected alSeleccionar(fila: IFilaVersion | null): void {
    if (fila) {
      this.seleccionar.emit(fila);
    }
  }
}

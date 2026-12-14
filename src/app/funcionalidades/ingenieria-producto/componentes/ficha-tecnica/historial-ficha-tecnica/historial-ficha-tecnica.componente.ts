import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ETIQUETAS_ESTADO_COMBINACION } from '../../../constantes/ingenieria-producto.constantes';
import { IVersionCombinacion } from '../../../modelos/combinacion.interface';

@Component({
  selector: 'app-historial-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  templateUrl: './historial-ficha-tecnica.componente.html',
})
export class HistorialFichaTecnicaComponente {
  readonly versiones = input.required<IVersionCombinacion[]>();

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
}

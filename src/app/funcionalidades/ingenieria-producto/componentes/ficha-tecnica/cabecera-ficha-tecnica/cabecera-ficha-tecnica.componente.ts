import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { Tag } from 'primeng/tag';
import { ETIQUETAS_ESTADO_COMBINACION, SEVERIDAD_ESTADO_COMBINACION } from '../../../constantes/ingenieria-producto.constantes';
import { ICabeceraFichaTecnica } from '../../../modelos/ficha-tecnica.interface';

@Component({
  selector: 'app-cabecera-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, DecimalPipe, PIcon, Tag],
  templateUrl: './cabecera-ficha-tecnica.componente.html',
})
export class CabeceraFichaTecnicaComponente {
  readonly cabecera = input.required<ICabeceraFichaTecnica>();
  readonly generadaEn = input.required<Date>();

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
}

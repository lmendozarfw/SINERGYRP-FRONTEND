import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { ETIQUETAS_ESTADO_COMBINACION, SEVERIDAD_ESTADO_COMBINACION } from '../../../constantes/ingenieria-producto.constantes';
import { ICabeceraFichaTecnica } from '../../../modelos/ficha-tecnica.interface';
import { AvisoInformativoComponente } from '@compartido/componentes';

@Component({
  selector: 'app-cabecera-ficha-tecnica',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, DatePipe, DecimalPipe, Tag],
  templateUrl: './cabecera-ficha-tecnica.componente.html',
})
export class CabeceraFichaTecnicaComponente {
  readonly cabecera = input.required<ICabeceraFichaTecnica>();
  protected readonly avisoBorrador = computed(() => {
    const version = this.cabecera().versionLiberada;
    return version
      ? 'Borrador · V' + version + ' vigente. Muestra el detalle actual, con cambios aún no liberados sobre la V' + version + ' que sigue vigente.'
      : 'Borrador · sin liberar. La combinación nunca se ha liberado; el detalle todavía puede cambiar.';
  });
  readonly generadaEn = input.required<Date>();

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { ICambioVersion } from '../../../modelos/version.interface';

@Component({
  selector: 'app-cambios-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Tag],
  templateUrl: './cambios-version.componente.html',
})
export class CambiosVersionComponente {
  readonly idTitulo = input.required<string>();
  readonly titulo = input.required<string>();
  readonly descripcion = input('');
  readonly cambios = input.required<ICambioVersion[]>();
  readonly vacio = input('Sin cambios.');
}

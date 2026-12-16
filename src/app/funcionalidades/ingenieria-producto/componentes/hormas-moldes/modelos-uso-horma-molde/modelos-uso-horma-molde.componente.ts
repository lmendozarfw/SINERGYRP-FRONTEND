import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Tag } from 'primeng/tag';
import { IModeloUso } from '../../../modelos/horma-molde.interface';
import { AvisoInformativoComponente } from '@compartido/componentes';

@Component({
  selector: 'app-modelos-uso-horma-molde',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, RouterLink, PIcon, ButtonDirective, Tag],
  templateUrl: './modelos-uso-horma-molde.componente.html',
})
export class ModelosUsoHormaMoldeComponente {
  readonly modelos = input.required<IModeloUso[]>();
  readonly cargando = input(false);
  readonly error = input<string | null>(null);
  readonly esNuevo = input(false);
  readonly texto = input.required<string>();

  readonly reintentar = output<void>();
}

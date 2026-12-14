import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';

@Component({
  selector: 'app-alternar-precosto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, ButtonDirective],
  template: `
    <button type="button" pButton variant="text" size="small" [attr.aria-pressed]="visible()" (click)="alternar.emit()">
      <svg [pIcon]="visible() ? 'eye-slash' : 'eye'" [size]="14"></svg>
      {{ visible() ? 'Ocultar precosto' : 'Ver precosto' }}
    </button>
  `,
})
export class AlternarPrecostoComponente {
  readonly visible = input.required<boolean>();
  readonly alternar = output<void>();
}

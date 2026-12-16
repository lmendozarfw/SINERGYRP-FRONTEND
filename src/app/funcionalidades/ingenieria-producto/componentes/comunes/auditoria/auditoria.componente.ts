import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { IAuditoria } from '../../../modelos/auditoria.interface';
import { lineasAuditoria } from '../../../utilidades/auditoria.utilidades';

@Component({
  selector: 'app-auditoria',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon],
  template: `
    @if (lineas().length) {
      <div class="flex items-start gap-2 text-xs text-ds-muted">
        <svg pIcon="history" [size]="12" class="mt-1 shrink-0" aria-hidden="true"></svg>
        <p class="m-0 flex flex-col gap-1">
          @for (linea of lineas(); track linea) {
            <span>{{ linea }}</span>
          }
        </p>
      </div>
    }
  `,
})
export class AuditoriaComponente {
  readonly auditoria = input<IAuditoria | null>(null);

  protected readonly lineas = computed(() => lineasAuditoria(this.auditoria()));
}

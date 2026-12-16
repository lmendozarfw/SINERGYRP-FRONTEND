import { Component, input } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { Message } from 'primeng/message';

@Component({
  selector: 'app-aviso-informativo',
  imports: [Message, PIcon],
  template: `
    <p-message [severity]="severidad()" [closable]="cerrable()">
      <div class="flex items-center justify-start gap-2 min-h-8">
        <div class="w-8 h-8 flex items-center justify-center rounded-ds-input bg-ds-navy-muted/20">
          <svg [pIcon]="icono()" [size]="18"></svg>
        </div>
        {{ mensaje() }}
      </div>
    </p-message>
  `,
})
export class AvisoInformativoComponente {
  mensaje = input.required<string>();
  icono = input<string>('megaphone');
  severidad = input<'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast'>('contrast');
  cerrable = input<boolean>(true);
}

import { Component, input, output } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';

@Component({
  selector: 'app-recurso-no-encontrado',
  imports: [PIcon, ButtonDirective],
  template: `
    <section class="ds-card ds-empty flex flex-col items-center gap-4 px-6 py-14 text-center">
      <span class="ds-empty__icon" aria-hidden="true">
        <svg [pIcon]="icono()" [size]="22"></svg>
      </span>
      <div class="flex max-w-md flex-col gap-2">
        <p class="ds-empty__eyebrow">{{ codigo() }}</p>
        <h2 class="ds-empty__title">{{ titulo() }}</h2>
        <p class="ds-empty__body">{{ descripcion() }}</p>
      </div>
      @if (mostrarAccion()) {
        <button type="button" pButton [outlined]="true" (click)="accion.emit()">
          @if (iconoAccion()) {
            <svg [pIcon]="iconoAccion()" [size]="14"></svg>
          }
          {{ textoAccion() }}
        </button>
      }
    </section>
  `,
  styles: [`
    .ds-empty__icon {
      display: flex;
      width: 56px;
      height: 56px;
      align-items: center;
      justify-content: center;
      border-radius: 16px;
      background: var(--ds-primary-soft);
      color: var(--ds-primary);
    }
    .ds-empty__eyebrow {
      margin: 0;
      color: var(--ds-text-muted);
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    .ds-empty__title {
      margin: 0;
      color: var(--ds-text);
      font-size: 22px;
      line-height: 30px;
      font-weight: 600;
    }
    .ds-empty__body {
      margin: 0;
      color: var(--ds-text-muted);
      font-size: 14px;
      line-height: 22px;
    }
  `],
})
export class RecursoNoEncontradoComponente {
  readonly icono = input('search');
  readonly codigo = input('No encontrado');
  readonly titulo = input('Recurso no encontrado');
  readonly descripcion = input('No pudimos encontrar la información que buscas.');
  readonly mostrarAccion = input(false);
  readonly textoAccion = input('Volver');
  readonly iconoAccion = input('arrow-left');
  readonly accion = output<void>();
}

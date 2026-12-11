import { Component, input, output } from '@angular/core';
import { PIcon } from '@primeicons/angular';

export interface IDatosTarjetaDomicilio {
  id: number;
  alias: string | null;
  tipoDomicilio: string;
  esPrincipal: boolean;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  nombreReceptor: string | null;
  telefono: string | null;
}

@Component({
  selector: 'app-tarjeta-domicilio',
  imports: [PIcon],
  template: `
    <article
      class="group relative flex flex-col rounded-lg border border-ds-line bg-ds-surface p-4 transition-colors hover:border-ds-primary-soft hover:bg-ds-canvas/40">
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-md bg-ds-canvas-strong text-ds-muted ring-1 ring-ds-line">
            <svg pIcon="map-marker" [size]="16"></svg>
          </span>
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <p class="truncate text-sm font-semibold text-ds-ink">{{ domicilio().alias || domicilio().tipoDomicilio }}</p>
              @if (domicilio().esPrincipal) {
              <span
                class="inline-flex items-center rounded-full bg-ds-primary-soft px-2 py-0.5 text-[11px] font-medium text-ds-primary">Principal</span>
              }
            </div>
            <p class="text-xs text-ds-muted">{{ domicilio().tipoDomicilio }}</p>
          </div>
        </div>
      </div>

      <div class="mt-4 flex flex-col gap-2 text-[13px]">
        <p class="font-medium leading-5 text-ds-ink">{{ direccion() }}</p>
        <p class="leading-5 text-ds-muted">{{ ubicacion() || 'Ubicación no especificada' }}</p>
        @if (domicilio().nombreReceptor || domicilio().telefono) {
        <div class="mt-1 flex flex-wrap gap-x-4 gap-y-1 border-t border-ds-line pt-3 text-xs text-ds-muted">
          @if (domicilio().nombreReceptor) { <span class="inline-flex items-center gap-1.5"><svg pIcon="user"
              [size]="13"></svg>{{ domicilio().nombreReceptor }}</span> }
          @if (domicilio().telefono) { <span class="inline-flex items-center gap-1.5"><svg pIcon="phone" [size]="13"></svg>{{
            domicilio().telefono }}</span> }
        </div>
        }
      </div>

      <div class="mt-4 flex items-center justify-end gap-1 border-t border-ds-line pt-3">
        <button type="button"
          class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-ds-muted transition-colors hover:bg-ds-primary-soft hover:text-ds-primary"
          (click)="editar.emit()">
          <svg pIcon="pencil" [size]="13"></svg>Editar
        </button>
        <button type="button"
          class="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-ds-muted transition-colors hover:bg-ds-danger-soft hover:text-ds-danger"
          (click)="eliminar.emit()">
          <svg pIcon="trash" [size]="13"></svg>Eliminar
        </button>
      </div>
    </article>
  `,
})
export class TarjetaDomicilioComponente {
  readonly domicilio = input.required<IDatosTarjetaDomicilio>();
  readonly direccion = input.required<string>();
  readonly ubicacion = input.required<string>();
  readonly editar = output<void>();
  readonly eliminar = output<void>();
}

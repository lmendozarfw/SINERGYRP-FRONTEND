import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Popover } from 'primeng/popover';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import { MAXIMO_FILTROS_MODELO } from '../../../constantes/ingenieria-producto.constantes';
import { CampoFiltroModelo, ICampoFiltroDisponible, IFiltroModelo } from '../../../modelos/filtro-modelo.interface';

@Component({
  selector: 'app-agregar-filtro-modelo',
  templateUrl: './agregar-filtro-modelo.componente.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, ButtonDirective, Popover, Select, EtiquetaFormularioComponente],
})
export class AgregarFiltroModeloComponente {
  readonly campos = input.required<ICampoFiltroDisponible[]>();
  readonly habilitado = input(true);
  readonly agregar = output<IFiltroModelo>();

  protected readonly maximo = MAXIMO_FILTROS_MODELO;
  protected readonly campo = signal<CampoFiltroModelo | null>(null);
  protected readonly valor = signal<string | null>(null);
  protected readonly valores = computed(() => this.campos().find((item) => item.campo === this.campo())?.valores ?? []);
  protected readonly etiquetaCampo = computed(() => this.campos().find((item) => item.campo === this.campo())?.etiqueta ?? 'el campo');
  protected readonly titulo = computed(() => {
    if (!this.habilitado()) {
      return 'Máximo ' + this.maximo + ' filtros adicionales';
    }
    return this.campos().length ? 'Filtra por un dato del modelo' : 'Ya usas todos los campos disponibles';
  });

  protected elegirCampo(campo: CampoFiltroModelo | null): void {
    this.campo.set(campo);
    this.valor.set(null);
  }

  protected confirmar(panel: Popover): void {
    const campo = this.campo();
    const valor = this.valor();
    if (!campo || !valor) {
      return;
    }
    this.agregar.emit({ campo, valor });
    panel.hide();
  }

  protected limpiar(): void {
    this.campo.set(null);
    this.valor.set(null);
  }
}

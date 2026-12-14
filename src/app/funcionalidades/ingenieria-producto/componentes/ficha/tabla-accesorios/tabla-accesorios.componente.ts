import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { Checkbox } from 'primeng/checkbox';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MAXIMO_CARACTERES_ACCESORIOS } from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ordenarAccesorios } from '../../../utilidades/combinacion.utilidades';

@Component({
  selector: 'app-tabla-accesorios',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, Checkbox, IconField, InputIcon, InputText],
  templateUrl: './tabla-accesorios.componente.html',
})
export class TablaAccesoriosComponente {
  readonly accesorios = input.required<IRegistroCatalogo[]>();
  readonly seleccionados = input<string[]>([]);
  readonly etiquetaId = input('accesorios');

  readonly cambiar = output<string[]>();

  protected readonly maximo = MAXIMO_CARACTERES_ACCESORIOS;
  protected readonly busqueda = signal('');

  protected readonly ordenados = computed(() => {
    const orden = ordenarAccesorios(this.accesorios().map((accesorio) => accesorio.codigo), this.accesorios());
    const porCodigo = new Map(this.accesorios().map((accesorio) => [accesorio.codigo, accesorio]));
    return orden.map((codigo) => porCodigo.get(codigo)!);
  });
  protected readonly visibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.ordenados().filter((accesorio) => !texto
      || accesorio.codigo.toLowerCase().includes(texto)
      || accesorio.descripcion.toLowerCase().includes(texto));
  });
  protected readonly conjunto = computed(() => new Set(this.seleccionados()));
  protected readonly caracteres = computed(() => this.seleccionados().join('').length);
  protected readonly codigo = computed(() => ordenarAccesorios(this.seleccionados(), this.accesorios()).join(''));

  protected elegido(codigo: string): boolean {
    return this.conjunto().has(codigo);
  }

  protected cabe(codigo: string): boolean {
    return this.elegido(codigo) || this.caracteres() + codigo.length <= this.maximo;
  }

  protected alternar(codigo: string): void {
    if (this.elegido(codigo)) {
      this.cambiar.emit(this.seleccionados().filter((item) => item !== codigo));
      return;
    }
    if (this.cabe(codigo)) {
      this.cambiar.emit(ordenarAccesorios([...this.seleccionados(), codigo], this.accesorios()));
    }
  }

  protected limpiar(): void {
    this.cambiar.emit([]);
  }
}

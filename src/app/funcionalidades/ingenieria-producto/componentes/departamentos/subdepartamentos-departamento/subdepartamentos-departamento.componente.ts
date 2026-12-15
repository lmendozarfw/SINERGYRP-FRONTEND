import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import {
  LARGO_CODIGO_SUBDEPARTAMENTO,
  LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO,
  LARGO_NOMBRE_SUBDEPARTAMENTO,
} from '../../../constantes/ingenieria-producto.constantes';
import { ISubdepartamento } from '../../../modelos/departamento.interface';
import { agregarSubdepartamento, cantidad, erroresSubdepartamento } from '../../../utilidades/departamento.utilidades';

@Component({
  selector: 'app-subdepartamentos-departamento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, ButtonDirective, InputText],
  templateUrl: './subdepartamentos-departamento.componente.html',
})
export class SubdepartamentosDepartamentoComponente {
  readonly subdepartamentos = input.required<ISubdepartamento[]>();
  readonly mostrarErrores = input(false);

  readonly cambiar = output<ISubdepartamento[]>();

  protected readonly largoCodigo = LARGO_CODIGO_SUBDEPARTAMENTO;
  protected readonly largoCorto = LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO;
  protected readonly largoNombre = LARGO_NOMBRE_SUBDEPARTAMENTO;
  protected readonly resumen = computed(() => cantidad(this.subdepartamentos().length, 'subdepartamento', 'subdepartamentos'));
  protected readonly errores = computed(() => new Map(this.subdepartamentos().map((item) => [item.id, erroresSubdepartamento(item, this.subdepartamentos())])));

  protected agregar(): void {
    this.cambiar.emit(agregarSubdepartamento(this.subdepartamentos()));
  }

  protected quitar(id: number): void {
    this.cambiar.emit(this.subdepartamentos().filter((item) => item.id !== id));
  }

  protected actualizar(id: number, cambios: Partial<ISubdepartamento>): void {
    this.cambiar.emit(this.subdepartamentos().map((item) => (item.id === id ? { ...item, ...cambios } : item)));
  }
}

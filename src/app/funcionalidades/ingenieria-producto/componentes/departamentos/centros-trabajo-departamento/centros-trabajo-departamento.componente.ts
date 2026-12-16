import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { IOpcionCatalogo } from '../../../modelos/catalogo.interface';
import { ICentroTrabajoDepartamento } from '../../../modelos/departamento.interface';
import { agregarCentroTrabajo, cantidad, erroresCentroTrabajo, porcentajeAsignado } from '../../../utilidades/departamento.utilidades';
import { AvisoInformativoComponente } from '@compartido/componentes';

@Component({
  selector: 'app-centros-trabajo-departamento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, FormsModule, PIcon, ButtonDirective, InputNumber, Select],
  templateUrl: './centros-trabajo-departamento.componente.html',
})
export class CentrosTrabajoDepartamentoComponente {
  readonly centros = input.required<ICentroTrabajoDepartamento[]>();
  readonly opciones = input<IOpcionCatalogo[]>([]);
  readonly mostrarErrores = input(false);

  readonly cambiar = output<ICentroTrabajoDepartamento[]>();

  protected readonly centroElegido = signal<number | null>(null);
  protected readonly asignado = computed(() => porcentajeAsignado(this.centros()));
  protected readonly resumen = computed(() => cantidad(this.centros().length, 'centro de trabajo', 'centros de trabajo') + ' · ' + this.asignado() + '% asignado');
  protected readonly disponibles = computed(() => this.opciones()
    .filter((opcion) => !this.centros().some((centro) => centro.idCentroTrabajo === opcion.id))
    .map((opcion) => ({ etiqueta: opcion.codigo + ' · ' + opcion.etiqueta, valor: opcion.id })));
  protected readonly errores = computed(() => new Map(this.centros().map((centro) => [centro.idCentroTrabajo, erroresCentroTrabajo(centro)])));

  protected nombre(id: number): string {
    const opcion = this.opciones().find((item) => item.id === id);
    return opcion ? opcion.codigo + ' · ' + opcion.etiqueta : 'Centro ' + id + ' (ya no existe)';
  }

  protected agregar(): void {
    const elegido = this.centroElegido();
    if (elegido === null) {
      return;
    }
    this.cambiar.emit(agregarCentroTrabajo(this.centros(), elegido));
    this.centroElegido.set(null);
  }

  protected quitar(id: number): void {
    this.cambiar.emit(this.centros().filter((centro) => centro.idCentroTrabajo !== id));
  }

  protected actualizar(id: number, cambios: Partial<ICentroTrabajoDepartamento>): void {
    this.cambiar.emit(this.centros().map((centro) => (centro.idCentroTrabajo === id ? { ...centro, ...cambios } : centro)));
  }
}

import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { ETIQUETAS_TIPO_EXCLUSION } from '../../../constantes/ingenieria-producto.constantes';
import { IOpcionCatalogo } from '../../../modelos/catalogo.interface';
import { IExclusionAvance, TipoExclusionAvance } from '../../../modelos/departamento.interface';
import { agregarExclusion, cantidad, contarExclusiones } from '../../../utilidades/departamento.utilidades';

interface IFilaExclusion extends IExclusionAvance {
  codigo: string;
  descripcion: string;
}

@Component({
  selector: 'app-exclusiones-departamento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, ButtonDirective, Select, Tag],
  templateUrl: './exclusiones-departamento.componente.html',
})
export class ExclusionesDepartamentoComponente {
  readonly exclusiones = input.required<IExclusionAvance[]>();
  readonly lineas = input<IOpcionCatalogo[]>([]);
  readonly modelos = input<IOpcionCatalogo[]>([]);

  readonly cambiar = output<IExclusionAvance[]>();

  protected readonly etiquetas = ETIQUETAS_TIPO_EXCLUSION;
  protected readonly lineaElegida = signal<number | null>(null);
  protected readonly modeloElegido = signal<number | null>(null);

  protected readonly lineasDisponibles = computed(() => this.disponibles(this.lineas(), 'linea'));
  protected readonly modelosDisponibles = computed(() => this.disponibles(this.modelos(), 'modelo'));
  protected readonly resumen = computed(() =>
    cantidad(contarExclusiones(this.exclusiones(), 'linea'), 'línea', 'líneas') + ' y '
    + cantidad(contarExclusiones(this.exclusiones(), 'modelo'), 'modelo', 'modelos') + ' no cuentan en el avance de este departamento.');
  protected readonly filas = computed<IFilaExclusion[]>(() => this.exclusiones().map((exclusion) => {
    const opcion = (exclusion.tipo === 'linea' ? this.lineas() : this.modelos()).find((item) => item.id === exclusion.idReferencia);
    return { ...exclusion, codigo: opcion?.codigo ?? String(exclusion.idReferencia), descripcion: opcion?.etiqueta ?? 'Ya no existe en el catálogo' };
  }));

  protected excluir(tipo: TipoExclusionAvance): void {
    const elegido = tipo === 'linea' ? this.lineaElegida() : this.modeloElegido();
    if (elegido === null) {
      return;
    }
    this.cambiar.emit(agregarExclusion(this.exclusiones(), tipo, elegido));
    (tipo === 'linea' ? this.lineaElegida : this.modeloElegido).set(null);
  }

  protected quitar(fila: IExclusionAvance): void {
    this.cambiar.emit(this.exclusiones().filter((item) => !(item.tipo === fila.tipo && item.idReferencia === fila.idReferencia)));
  }

  private disponibles(opciones: IOpcionCatalogo[], tipo: TipoExclusionAvance): { etiqueta: string; valor: number }[] {
    return opciones
      .filter((opcion) => !this.exclusiones().some((exclusion) => exclusion.tipo === tipo && exclusion.idReferencia === opcion.id))
      .map((opcion) => ({ etiqueta: opcion.codigo + ' · ' + opcion.etiqueta, valor: opcion.id }));
  }
}

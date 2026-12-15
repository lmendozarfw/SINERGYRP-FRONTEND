import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import {
  ETIQUETAS_GENERO_HORMA,
  ETIQUETAS_HORMA_MOLDE,
  LARGO_CODIGO_HORMA_MOLDE,
  MAXIMO_MINUTOS_VUELTA_HORMA,
  MAXIMO_PARES_DIA_HORMA,
} from '../../../constantes/ingenieria-producto.constantes';
import { GeneroHorma, IDatosHormaMolde, TipoHormaMolde } from '../../../modelos/horma-molde.interface';

export interface IOpcionCorridaHormaMolde {
  etiqueta: string;
  valor: number;
}

@Component({
  selector: 'app-datos-horma-molde',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, InputNumber, InputText, Select, EtiquetaFormularioComponente, MensajeAyudaErrorComponente],
  templateUrl: './datos-horma-molde.componente.html',
})
export class DatosHormaMoldeComponente {
  readonly formulario = input.required<FieldTree<IDatosHormaMolde>>();
  readonly tipo = input.required<TipoHormaMolde>();
  readonly corridas = input<IOpcionCorridaHormaMolde[]>([]);
  readonly esNuevo = input(false);

  protected readonly esHorma = computed(() => this.tipo() === 'horma');
  protected readonly titulo = computed(() => (this.esHorma() ? 'Datos de la horma' : 'Datos del molde'));
  protected readonly ayudaCodigo = computed(() => (this.esNuevo() ? 'Máximo ' + LARGO_CODIGO_HORMA_MOLDE + ' caracteres.' : 'Solo lectura.'));
  protected readonly ayudaCorrida = computed(() => 'Define las tallas de la existencia de ' + ETIQUETAS_HORMA_MOLDE[this.tipo()].articulo + ' ' + ETIQUETAS_HORMA_MOLDE[this.tipo()].singular + '.');
  protected readonly maximoPares = MAXIMO_PARES_DIA_HORMA;
  protected readonly maximoMinutos = MAXIMO_MINUTOS_VUELTA_HORMA;
  protected readonly opcionesEstado = [
    { etiqueta: 'Activo', valor: true },
    { etiqueta: 'Inactivo', valor: false },
  ];
  protected readonly generos = (Object.keys(ETIQUETAS_GENERO_HORMA) as GeneroHorma[]).map((valor) => ({ etiqueta: ETIQUETAS_GENERO_HORMA[valor], valor }));
}

import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Checkbox } from 'primeng/checkbox';
import { Select } from 'primeng/select';
import { IslaNotificacionesServicio, AvisoInformativoComponente } from '@compartido/componentes';
import {
  CATALOGO_CONCEPTO_COMBINACION,
  ETIQUETAS_CONCEPTO_COMBINACION,
  ORDEN_CONCEPTOS_COMBINACION,
} from '../../../constantes/ingenieria-producto.constantes';
import { IParametroCombinacion } from '../../../modelos/parametro-combinacion.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';

@Component({
  selector: 'app-catalogo-parametros-combinacion',
  templateUrl: './catalogo-parametros-combinacion.componente.html',
  imports: [AvisoInformativoComponente, FormsModule, Checkbox, Select],
})
export class CatalogoParametrosCombinacionComponente implements OnInit {
  private readonly isla = inject(IslaNotificacionesServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);
  protected readonly etiquetas = ETIQUETAS_CONCEPTO_COMBINACION;

  protected readonly filas = computed(() => {
    const parametros = new Map(this.store.parametros().map((parametro) => [parametro.concepto, parametro]));
    return ORDEN_CONCEPTOS_COMBINACION.map((concepto, indice) => ({
      posicion: indice + 2,
      parametro: parametros.get(concepto),
      opciones: concepto === 'material'
        ? this.store.materiales().map((material) => ({ etiqueta: material.codigo + ' · ' + material.descripcion, valor: material.codigo }))
        : this.store.registrosDe(CATALOGO_CONCEPTO_COMBINACION[concepto]).map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.codigo })),
    })).filter((fila) => fila.parametro);
  });

  async ngOnInit(): Promise<void> {
    await this.store.cargarTodo();
    await this.store.listarParametros();
  }

  protected async actualizar(parametro: IParametroCombinacion, cambios: Partial<IParametroCombinacion>): Promise<void> {
    const actualizado = { ...parametro, ...cambios };
    if (!actualizado.usar) {
      actualizado.valorFijo = null;
    }
    try {
      await this.store.actualizarParametro(actualizado);
      this.isla.exito('Parámetro actualizado', ETIQUETAS_CONCEPTO_COMBINACION[parametro.concepto]);
    } catch (error: unknown) {
      this.isla.error('No se pudo actualizar', error instanceof Error ? error.message : undefined);
    }
  }
}

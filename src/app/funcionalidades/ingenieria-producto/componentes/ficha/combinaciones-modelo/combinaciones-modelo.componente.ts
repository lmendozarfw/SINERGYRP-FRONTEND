import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Drawer } from 'primeng/drawer';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import {
  ETIQUETAS_CONCEPTO_COMBINACION,
  ETIQUETAS_ESTADO_COMBINACION,
  ORDEN_CONCEPTOS_COMBINACION,
  SEVERIDAD_ESTADO_COMBINACION,
} from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICombinacion, IValoresCombinacion, VALORES_COMBINACION_VACIOS } from '../../../modelos/combinacion.interface';
import { IMaterial } from '../../../modelos/material.interface';
import { ConceptoCombinacion, IParametroCombinacion } from '../../../modelos/parametro-combinacion.interface';
import { GaleriaFotosComponente } from '../../comunes/galeria-fotos/galeria-fotos.componente';
import { TablaAccesoriosComponente } from '../tabla-accesorios/tabla-accesorios.componente';

export type OpcionesConceptos = Record<ConceptoCombinacion, IRegistroCatalogo[]>;

export interface IPrevisualizacionCodigo {
  codigo: string;
  conGuiones: string;
  errores: string[];
}

export interface ICopiaCombinacion {
  idOrigen: number;
  valores: IValoresCombinacion;
}

export interface IAgregarFotosCombinacion {
  idCombinacion: number;
  archivos: File[];
}

export interface IFotoCombinacion {
  idCombinacion: number;
  idFoto: number;
}

@Component({
  selector: 'app-combinaciones-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, PIcon, ButtonDirective, Dialog, Drawer, Select, Table, Tag, EtiquetaFormularioComponente, GaleriaFotosComponente, TablaAccesoriosComponente],
  templateUrl: './combinaciones-modelo.componente.html',
})
export class CombinacionesModeloComponente {
  readonly combinaciones = input.required<ICombinacion[]>();
  readonly codigosConGuiones = input.required<Map<number, string>>();
  readonly materialesCompletos = input.required<Map<number, boolean>>();
  readonly parametros = input.required<IParametroCombinacion[]>();
  readonly opcionesConceptos = input.required<OpcionesConceptos>();
  readonly previsualizar = input.required<(valores: IValoresCombinacion) => IPrevisualizacionCodigo>();
  readonly editable = input(false);
  readonly procesando = input(false);

  readonly agregar = output<IValoresCombinacion>();
  readonly copiar = output<ICopiaCombinacion>();
  readonly eliminar = output<ICombinacion>();
  readonly pasarABorrador = output<ICombinacion>();
  readonly abrirDetalle = output<number>();
  readonly agregarFotos = output<IAgregarFotosCombinacion>();
  readonly quitarFoto = output<IFotoCombinacion>();
  readonly marcarFotoPrincipal = output<IFotoCombinacion>();

  protected readonly idCombinacionFotos = signal<number | null>(null);
  protected readonly combinacionFotos = computed(() => this.combinaciones().find((combinacion) => combinacion.id === this.idCombinacionFotos()) ?? null);

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;

  protected readonly drawerVisible = signal(false);
  protected readonly origenCopia = signal<ICombinacion | null>(null);
  protected readonly valores = signal<IValoresCombinacion>({ ...VALORES_COMBINACION_VACIOS });
  protected readonly intentoGuardar = signal(false);

  protected readonly conceptos = computed(() => {
    const parametros = new Map(this.parametros().map((parametro) => [parametro.concepto, parametro]));
    return ORDEN_CONCEPTOS_COMBINACION
      .map((concepto) => ({ concepto, parametro: parametros.get(concepto) }))
      .filter((item) => item.parametro?.usar)
      .map(({ concepto, parametro }) => ({
        concepto,
        etiqueta: ETIQUETAS_CONCEPTO_COMBINACION[concepto],
        valorFijo: parametro!.valorFijo,
        opciones: this.opcionesConceptos()[concepto]
          .filter((registro) => registro.activo)
          .map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.codigo })),
      }));
  });

  protected readonly accesoriosActivos = computed(() => this.opcionesConceptos().accesorios.filter((registro) => registro.activo));

  protected readonly previa = computed(() => this.previsualizar()(this.valores()));

  protected etiqueta(combinacion: ICombinacion): string {
    return ETIQUETAS_ESTADO_COMBINACION[combinacion.estado];
  }

  protected severidad(combinacion: ICombinacion): 'secondary' | 'success' | 'contrast' {
    return SEVERIDAD_ESTADO_COMBINACION[combinacion.estado];
  }

  protected abrirNueva(): void {
    this.origenCopia.set(null);
    this.valores.set({ ...VALORES_COMBINACION_VACIOS, accesorios: [] });
    this.intentoGuardar.set(false);
    this.drawerVisible.set(true);
  }

  protected abrirCopia(combinacion: ICombinacion): void {
    this.origenCopia.set(combinacion);
    this.valores.set({ ...combinacion.valores, accesorios: [...combinacion.valores.accesorios] });
    this.intentoGuardar.set(false);
    this.drawerVisible.set(true);
  }

  protected fijarValor(concepto: ConceptoCombinacion, valor: string | string[] | null): void {
    this.valores.update((actual) => concepto === 'accesorios'
      ? { ...actual, accesorios: (valor as string[] | null) ?? [] }
      : { ...actual, [concepto]: (valor as string | null) ?? null });
  }

  protected valorDe(concepto: ConceptoCombinacion): string | string[] | null {
    return this.valores()[concepto];
  }

  protected confirmar(): void {
    this.intentoGuardar.set(true);
    if (this.previa().errores.length) {
      return;
    }
    const origen = this.origenCopia();
    if (origen) {
      this.copiar.emit({ idOrigen: origen.id, valores: this.valores() });
    } else {
      this.agregar.emit(this.valores());
    }
    this.drawerVisible.set(false);
  }
}

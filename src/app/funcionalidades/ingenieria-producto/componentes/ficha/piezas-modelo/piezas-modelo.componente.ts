import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Injector, input, output, signal } from '@angular/core';
import { form, FormField, min, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Drawer } from 'primeng/drawer';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { IRegistroBasico, IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICorrida } from '../../../modelos/corrida.interface';
import { IPiezaModelo } from '../../../modelos/pieza-modelo.interface';
import { IPieza } from '../../../modelos/pieza.interface';

export interface IOpcionesPiezasModelo {
  piezas: IPieza[];
  unidades: IRegistroCatalogo[];
  departamentos: IRegistroBasico[];
  suajes: IRegistroCatalogo[];
  corridas: ICorrida[];
}

interface IFilaPieza {
  piezaModelo: IPiezaModelo;
  pieza: IPieza | undefined;
  unidad: string;
  departamento: string;
  corrida: string;
  suaje: string;
  enUso: boolean;
}

const PIEZA_MODELO_VACIA: IPiezaModelo = {
  id: 0,
  idPieza: 0,
  idUnidadMedida: null,
  idDepartamento: null,
  idCorrida: null,
  idSuaje: null,
  desglose: false,
  consumo: 0,
  rendimiento: 0,
};

@Component({
  selector: 'app-piezas-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, FormField, PIcon, ButtonDirective, Checkbox, Drawer, InputNumber, InputText, Select, Table, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente],
  templateUrl: './piezas-modelo.componente.html',
})
export class PiezasModeloComponente {
  private readonly injector = inject(Injector);

  readonly piezas = input.required<IPiezaModelo[]>();
  readonly opciones = input.required<IOpcionesPiezasModelo>();
  readonly idCorridaModelo = input<number | null>(null);
  readonly piezasEnUso = input<Set<number>>(new Set());
  readonly editable = input(false);
  readonly procesando = input(false);

  readonly guardar = output<IPiezaModelo[]>();

  protected readonly drawerVisible = signal(false);
  protected readonly editando = signal<number | null>(null);
  private readonly datos = signal<IPiezaModelo>({ ...PIEZA_MODELO_VACIA });
  protected readonly formulario = form(this.datos, (campo) => {
    min(campo.idPieza, 1, { message: 'Elige la pieza.' });
    required(campo.consumo, { message: 'Captura el consumo.' });
    min(campo.consumo, 0, { message: 'El consumo no puede ser negativo.' });
    min(campo.rendimiento, 0, { message: 'El rendimiento no puede ser negativo.' });
  }, { injector: this.injector });

  protected readonly filas = computed<IFilaPieza[]>(() => {
    const opciones = this.opciones();
    const etiqueta = (lista: IRegistroBasico[], id: number | null) => lista.find((item) => item.id === id)?.codigo ?? '—';
    return this.piezas().map((piezaModelo) => ({
      piezaModelo,
      pieza: opciones.piezas.find((pieza) => pieza.id === piezaModelo.idPieza),
      unidad: etiqueta(opciones.unidades, piezaModelo.idUnidadMedida),
      departamento: opciones.departamentos.find((item) => item.id === piezaModelo.idDepartamento)?.descripcion ?? '—',
      corrida: opciones.corridas.find((item) => item.id === piezaModelo.idCorrida)?.codigo ?? '—',
      suaje: etiqueta(opciones.suajes, piezaModelo.idSuaje),
      enUso: this.piezasEnUso().has(piezaModelo.id),
    }));
  });

  protected readonly opcionesPieza = computed(() => {
    const usadas = new Set(this.piezas().filter((pieza) => pieza.id !== this.editando()).map((pieza) => pieza.idPieza));
    return this.opciones().piezas
      .filter((pieza) => pieza.activo && !usadas.has(pieza.id!))
      .map((pieza) => ({ etiqueta: pieza.codigo + ' · ' + pieza.descripcion + (pieza.tipo === 'concepto' ? ' (concepto)' : ''), valor: pieza.id }));
  });

  protected readonly unidadCatalogo = computed(() => {
    const pieza = this.opciones().piezas.find((item) => item.id === this.datos().idPieza);
    const unidad = this.opciones().unidades.find((item) => item.id === pieza?.idUnidadMedida);
    return unidad ? unidad.codigo + ' · ' + unidad.descripcion : pieza ? 'Sin unidad en el catálogo' : 'Elige la pieza';
  });

  protected readonly esConcepto = computed(() => this.opciones().piezas.find((pieza) => pieza.id === this.datos().idPieza)?.tipo === 'concepto');

  protected registros(lista: IRegistroBasico[]): { etiqueta: string; valor: number | undefined }[] {
    return lista.map((item) => ({ etiqueta: item.codigo + ' · ' + item.descripcion, valor: item.id }));
  }

  protected corridasOpciones(): { etiqueta: string; valor: number | undefined }[] {
    return this.opciones().corridas.map((corrida) => ({ etiqueta: corrida.codigo + ' · ' + corrida.descripcion, valor: corrida.id }));
  }

  protected abrirNueva(): void {
    this.editando.set(null);
    this.datos.set({ ...PIEZA_MODELO_VACIA, idCorrida: this.idCorridaModelo() });
    this.formulario().reset();
    this.drawerVisible.set(true);
  }

  protected abrirEdicion(pieza: IPiezaModelo): void {
    this.editando.set(pieza.id);
    this.datos.set({ ...pieza });
    this.formulario().reset();
    this.drawerVisible.set(true);
  }

  protected alElegirPieza(idPieza: number): void {
    const pieza = this.opciones().piezas.find((item) => item.id === idPieza);
    if (!pieza) {
      return;
    }
    this.datos.update((actual) => ({
      ...actual,
      idPieza,
      idUnidadMedida: pieza.idUnidadMedida,
      idDepartamento: pieza.idDepartamento,
      idCorrida: pieza.tipo === 'concepto' ? null : actual.idCorrida ?? this.idCorridaModelo(),
      desglose: pieza.desglose,
      consumo: pieza.consumo,
      rendimiento: pieza.rendimiento,
    }));
  }

  protected alCambiarConsumo(consumo: number | null): void {
    const valor = Number(consumo) || 0;
    this.datos.update((actual) => ({ ...actual, consumo: valor, rendimiento: valor > 0 ? Math.round((1 / valor) * 10000) / 10000 : 0 }));
  }

  protected confirmar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) {
      return;
    }
    const catalogo = this.opciones().piezas.find((item) => item.id === this.datos().idPieza);
    const pieza = { ...this.datos(), idUnidadMedida: catalogo?.idUnidadMedida ?? null };
    const id = this.editando();
    const piezas = id
      ? this.piezas().map((item) => (item.id === id ? { ...pieza, id } : item))
      : [...this.piezas(), { ...pieza, id: this.piezas().reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1 }];
    this.guardar.emit(piezas);
    this.drawerVisible.set(false);
  }

  protected quitar(pieza: IPiezaModelo): void {
    this.guardar.emit(this.piezas().filter((item) => item.id !== pieza.id));
  }
}

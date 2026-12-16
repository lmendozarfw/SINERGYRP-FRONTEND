import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, min, pattern, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Drawer } from 'primeng/drawer';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { LARGO_MAXIMO_NUMERO_PIEZA } from '../../../constantes/ingenieria-producto.constantes';
import { ClaveCatalogoSimple } from '../../../modelos/catalogo.interface';
import { IPieza, PIEZA_VACIA } from '../../../modelos/pieza.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { IAuditoria } from '../../../modelos/auditoria.interface';
import { auditoriaDe, sinAuditoria } from '../../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../comunes/auditoria/auditoria.componente';

@Component({
  selector: 'app-catalogo-piezas',
  templateUrl: './catalogo-piezas.componente.html',
  imports: [SearchInputComponent, DecimalPipe, FormField, PIcon, ButtonDirective, Checkbox, Drawer, InputNumber, InputText, Paginator, Select, Table, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente, AuditoriaComponente],
})
export class CatalogoPiezasComponente implements OnInit {
  private readonly injector = inject(Injector);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly busqueda = signal('');
  protected readonly primeraFila = signal(0);
  protected readonly registrosPorPagina = signal(10);
  protected readonly drawerVisible = signal(false);
  protected readonly auditoria = signal<IAuditoria | null>(null);
  private readonly datos = signal<IPieza>({ ...PIEZA_VACIA });
  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El número es obligatorio.' });
    pattern(campo.codigo, new RegExp('^\\d{1,' + LARGO_MAXIMO_NUMERO_PIEZA + '}$'), { message: 'Solo números, máximo ' + LARGO_MAXIMO_NUMERO_PIEZA + ' dígitos.' });
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    maxLength(campo.descripcion, 60, { message: 'Usa máximo 60 caracteres.' });
    required(campo.idUnidadMedida, { when: ({ valueOf }) => this.store.piezaRequiereUnidad(valueOf(campo.tipo)), message: 'Elige la unidad.' });
    min(campo.consumo, 0, { message: 'No puede ser negativo.' });
    min(campo.rendimiento, 0, { message: 'No puede ser negativo.' });
  }, { injector: this.injector });

  protected readonly largoNumero = LARGO_MAXIMO_NUMERO_PIEZA;
  protected readonly opcionesTipo = [
    { etiqueta: 'Pieza', valor: 'pieza' },
    { etiqueta: 'Concepto', valor: 'concepto' },
  ];
  protected readonly esConcepto = computed(() => this.datos().tipo === 'concepto');
  protected readonly datosId = computed(() => this.datos().id);
  protected readonly piezasFiltradas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.store.piezas().filter((pieza) => !texto || pieza.codigo.includes(texto) || pieza.descripcion.toLowerCase().includes(texto));
  });
  protected readonly piezasPagina = computed(() => this.piezasFiltradas().slice(this.primeraFila(), this.primeraFila() + this.registrosPorPagina()));

  protected buscar(texto: string): void {
    this.busqueda.set(texto);
    this.primeraFila.set(0);
  }

  protected cambiarPagina(evento: { first?: number; rows?: number }): void {
    this.primeraFila.set(evento.first ?? 0);
    this.registrosPorPagina.set(evento.rows ?? this.registrosPorPagina());
  }

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.store.listarPiezas(),
      this.store.listarRegistros('unidades-medida'),
      this.store.listarDepartamentos(),
    ]);
  }

  protected registros(clave: ClaveCatalogoSimple): { etiqueta: string; valor: number | undefined }[] {
    return this.store.registrosDe(clave).map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.id }));
  }

  protected departamentos(): { etiqueta: string; valor: number | undefined }[] {
    return this.store.departamentos()
      .filter((departamento) => departamento.activo || departamento.id === this.datos().idDepartamento)
      .map((departamento) => ({ etiqueta: departamento.codigo + ' · ' + departamento.descripcion + (departamento.activo ? '' : ' (inactivo)'), valor: departamento.id }));
  }

  protected departamento(id: number | null): string {
    return this.store.departamentos().find((departamento) => departamento.id === id)?.codigo ?? '—';
  }

  protected nombre(clave: ClaveCatalogoSimple, id: number | null): string {
    return this.store.registrosDe(clave).find((registro) => registro.id === id)?.codigo ?? '—';
  }

  protected opciones(pieza: IPieza): string {
    return [
      pieza.piezaBase ? 'Pieza base' : '',
      pieza.desglose ? 'Desglose' : '',
      pieza.aplicaTolerancia ? 'Tolerancia' : '',
      pieza.llevaPorcentajePunto ? '% por punto' : '',
      pieza.controlaRendimiento ? 'Controla rendimiento' : '',
    ].filter(Boolean).join(' · ') || '—';
  }

  protected abrir(pieza?: IPieza): void {
    this.auditoria.set(auditoriaDe(pieza));
    this.datos.set({ ...PIEZA_VACIA, ...(pieza ? sinAuditoria(pieza) : {}) });
    this.formulario().reset();
    this.drawerVisible.set(true);
  }

  protected alCambiarConsumo(consumo: number | null): void {
    const valor = Number(consumo) || 0;
    this.datos.update((actual) => ({ ...actual, consumo: valor, rendimiento: valor > 0 ? Math.round((1 / valor) * 10000) / 10000 : 0 }));
  }

  protected async guardar(): Promise<void> {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) {
      return;
    }
    const datos = this.datos();
    const pieza = { ...datos, codigo: datos.codigo.trim(), descripcion: datos.descripcion.trim().toUpperCase() };
    try {
      await this.store.guardarPieza(pieza);
      this.isla.exito('Pieza guardada', pieza.codigo + ' · ' + pieza.descripcion);
      this.drawerVisible.set(false);
    } catch (error: unknown) {
      this.isla.error('No se pudo guardar la pieza', error instanceof Error ? error.message : undefined);
    }
  }

  protected cambiarActivo(pieza: IPieza): void {
    if (!pieza.activo) {
      this.aplicarActivo(pieza, true);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Desactivar pieza?',
      mensaje: 'La pieza ' + pieza.codigo + ' · ' + pieza.descripcion + ' ya no se podrá agregar a modelos. Los modelos que ya la tienen la conservan. Puedes volver a activarla cuando quieras.',
      tipo: 'advertencia',
      textoAceptar: 'Desactivar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.aplicarActivo(pieza, false),
    });
  }

  private async aplicarActivo(pieza: IPieza, activo: boolean): Promise<void> {
    try {
      await this.store.cambiarActivoPieza(pieza.id!, activo);
      this.isla.exito(activo ? 'Pieza activada' : 'Pieza desactivada', pieza.codigo + ' · ' + pieza.descripcion);
    } catch (error: unknown) {
      this.isla.error('No se pudo ' + (activo ? 'activar' : 'desactivar') + ' la pieza', error instanceof Error ? error.message : undefined);
    }
  }
}

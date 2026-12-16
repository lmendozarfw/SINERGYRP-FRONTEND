import { Component, computed, inject, input, signal } from '@angular/core';
import { FieldTree, form, FormField, maxLength, required, validate } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Paginator } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { CellEditor, EditableColumn, Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { MensajeAyudaErrorComponente } from '@compartido/componentes';
import { IDatosPaginacion } from '@nucleo/interfaces';
import { CatalogoCrudComponente } from '@compartido/componentes/catalogo/catalogo-crud.componente';
import { IDefinicionCatalogo, IRegistroCatalogo, REGISTRO_CATALOGO_VACIO } from '../../../modelos/catalogo.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { textoAuditoria } from '../../../utilidades/auditoria.utilidades';
import { IFilaCatalogo } from '@compartido/componentes/catalogo/catalogo-fila.interface';

@Component({
  selector: 'app-catalogo-simple',
  templateUrl: './catalogo-simple.componente.html',
  imports: [ButtonDirective, CellEditor, EditableColumn, FormField, InputText, MensajeAyudaErrorComponente, Paginator, PIcon, Select, Table, Tag],
})
export class CatalogoSimpleComponente extends CatalogoCrudComponente<IRegistroCatalogo, IRegistroCatalogo> {
  readonly definicion = input.required<IDefinicionCatalogo>();

  protected readonly store = inject(CatalogosIngenieriaStore);
  protected readonly valorVacio = REGISTRO_CATALOGO_VACIO;
  protected readonly articulo = 'el';
  protected override readonly formulario: FieldTree<IRegistroCatalogo> = this.construirFormulario();

  private readonly pagina = signal(1);
  private readonly todos = computed(() => this.store.registrosDe(this.definicion().clave));
  private readonly totalPaginas = computed(() => Math.max(1, Math.ceil(this.todos().length / this.registrosPorPagina())));
  private readonly paginaVigente = computed(() => Math.min(this.pagina(), this.totalPaginas()));

  protected readonly estados = [
    { etiqueta: 'Activo', valor: true },
    { etiqueta: 'Inactivo', valor: false },
  ];

  protected get nombreSingular(): string {
    return 'Registro';
  }

  protected get nombrePlural(): string {
    return this.definicion().titulo.toLowerCase();
  }

  protected opcionesRelacion(): { etiqueta: string; valor: number | undefined }[] {
    const relacion = this.definicion().relacion;
    if (!relacion) {
      return [];
    }
    if (relacion.origen === 'corridas') {
      return this.store.corridas().map((corrida) => ({ etiqueta: corrida.codigo + ' · ' + corrida.descripcion, valor: corrida.id }));
    }
    return this.store.registrosDe(relacion.origen).map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.id }));
  }

  protected etiquetaExtra(valor: string): string {
    const opciones = this.definicion().extra?.opciones;
    return (opciones ? opciones.find((opcion) => opcion.valor === valor)?.etiqueta : valor) || '—';
  }

  protected etiquetaRelacion(id: number | null): string {
    return this.opcionesRelacion().find((opcion) => opcion.valor === id)?.etiqueta ?? '—';
  }

  protected obtenerItems(): IRegistroCatalogo[] {
    const inicio = (this.paginaVigente() - 1) * this.registrosPorPagina();
    return this.todos().slice(inicio, inicio + this.registrosPorPagina());
  }

  protected obtenerPaginacion(): IDatosPaginacion {
    const paginaActual = this.paginaVigente();
    return {
      numeroRegistros: this.obtenerItems().length,
      paginaActual,
      tienePaginaAnterior: paginaActual > 1,
      tienePaginaSiguiente: paginaActual < this.totalPaginas(),
      totalPaginas: this.totalPaginas(),
      totalRegistros: this.todos().length,
    };
  }

  protected reiniciarStore(): void {
    this.pagina.set(1);
  }

  protected async listar(pagina?: number): Promise<void> {
    if (pagina) {
      this.pagina.set(pagina);
      return;
    }
    const relacion = this.definicion().relacion;
    await Promise.all([
      this.store.listarRegistros(this.definicion().clave),
      relacion?.origen === 'corridas' ? this.store.listarCorridas() : relacion ? this.store.listarRegistros(relacion.origen) : Promise.resolve(),
    ]);
  }

  protected crear(datos: unknown): Promise<boolean> {
    return this.intentar(() => this.store.crearRegistro(this.definicion().clave, datos as IRegistroCatalogo), 'registrar');
  }

  protected actualizar(id: number, datos: unknown): Promise<boolean> {
    return this.intentar(() => this.store.actualizarRegistro(this.definicion().clave, { ...(datos as IRegistroCatalogo), id }), 'actualizar');
  }

  protected eliminar(id: number): Promise<boolean> {
    return this.intentar(() => this.store.cambiarActivoRegistro(this.definicion().clave, id, false), 'desactivar');
  }

  protected estaActivo(id: number): boolean {
    return this.todos().find((registro) => registro.id === id)?.activo ?? true;
  }

  protected auditoriaFila(id: number): string {
    return textoAuditoria(this.todos().find((registro) => registro.id === id));
  }

  protected cambiarActivo(fila: IFilaCatalogo<IRegistroCatalogo>): void {
    const registro = this.todos().find((item) => item.id === fila.id);
    if (!registro) {
      return;
    }
    if (!registro.activo) {
      this.aplicarActivo(registro, true);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Desactivar registro?',
      mensaje: registro.codigo + ' · ' + registro.descripcion + ' ya no se podrá elegir en registros nuevos. Lo que ya lo usa lo conserva. Puedes volver a activarlo cuando quieras.',
      tipo: 'advertencia',
      textoAceptar: 'Desactivar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.aplicarActivo(registro, false),
    });
  }

  private async aplicarActivo(registro: IRegistroCatalogo, activo: boolean): Promise<void> {
    const exitoso = await this.intentar(() => this.store.cambiarActivoRegistro(this.definicion().clave, registro.id!, activo), activo ? 'activar' : 'desactivar');
    if (exitoso) {
      this.sincronizarFilas();
      this.isla.exito(activo ? 'Registro activado' : 'Registro desactivado', registro.codigo + ' · ' + registro.descripcion);
    }
  }

  private async intentar(operacion: () => Promise<void>, accion: string): Promise<boolean> {
    try {
      await operacion();
      return true;
    } catch (error: unknown) {
      this.isla.error('No se pudo ' + accion + ' el registro', error instanceof Error ? error.message : '');
      return false;
    }
  }

  protected construirFormulario(registro?: IRegistroCatalogo): FieldTree<IRegistroCatalogo> {
    const modelo = signal<IRegistroCatalogo>({ ...REGISTRO_CATALOGO_VACIO, ...registro });
    return form(modelo, (campo) => {
      validate(campo.codigo, ({ value }) => {
        const error = this.store.errorCodigoRegistro(this.definicion(), String(value() ?? ''));
        return error ? { kind: 'codigo', message: error } : undefined;
      });
      required(campo.descripcion, { message: 'La descripción es obligatoria.' });
      maxLength(campo.descripcion, () => this.definicion().largoDescripcion, { message: 'La descripción es demasiado larga.' });
      validate(campo.valorExtra, ({ value }) => {
        const error = this.store.errorValorExtraRegistro(this.definicion(), String(value() ?? ''));
        return error ? { kind: 'extra', message: error } : undefined;
      });
    }, { injector: this.injector });
  }

  protected obtenerValores(formulario: FieldTree<IRegistroCatalogo>): IRegistroCatalogo {
    return {
      codigo: String(formulario.codigo().value() ?? '').trim(),
      descripcion: String(formulario.descripcion().value() ?? '').trim(),
      valorExtra: String(formulario.valorExtra().value() ?? '').trim(),
      idRelacion: formulario.idRelacion().value() ?? null,
      activo: formulario.activo().value() !== false,
    };
  }

  protected valoresCrear(valores: IRegistroCatalogo): IRegistroCatalogo {
    return { ...valores, activo: true };
  }

  protected valoresActualizar(valores: IRegistroCatalogo): IRegistroCatalogo {
    return valores;
  }
}

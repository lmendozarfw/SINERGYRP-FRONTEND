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
    return this.intentar(() => this.store.eliminarRegistro(this.definicion().clave, id), 'eliminar');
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
      required(campo.codigo, { message: 'El código es obligatorio.' });
      maxLength(campo.codigo, () => this.definicion().largoCodigo, { message: 'El código es demasiado largo para este catálogo.' });
      validate(campo.codigo, ({ value }) => {
        const texto = String(value() ?? '').trim();
        if (this.definicion().codigoNumerico && texto && !/^\d+$/.test(texto)) {
          return { kind: 'numero', message: 'El código solo lleva números.' };
        }
        return undefined;
      });
      required(campo.descripcion, { message: 'La descripción es obligatoria.' });
      maxLength(campo.descripcion, () => this.definicion().largoDescripcion, { message: 'La descripción es demasiado larga.' });
      validate(campo.valorExtra, ({ value }) => {
        const extra = this.definicion().extra;
        const texto = String(value() ?? '').trim();
        if (extra?.obligatorio && !texto) {
          return { kind: 'requerido', message: extra.opciones ? 'Elige ' + extra.etiqueta.toLowerCase() + '.' : 'Captura ' + extra.etiqueta.toLowerCase() + '.' };
        }
        if (extra?.numerico && texto && !/^\d+$/.test(texto)) {
          return { kind: 'numero', message: 'Escribe un número entero.' };
        }
        if (extra?.rango && texto && (Number(texto) < extra.rango[0] || Number(texto) > extra.rango[1])) {
          return { kind: 'rango', message: 'Escribe un valor de ' + extra.rango[0] + ' a ' + extra.rango[1] + '.' };
        }
        if (extra?.opciones && texto && !extra.opciones.some((opcion) => opcion.valor === texto)) {
          return { kind: 'opcion', message: 'Elige una opción de la lista.' };
        }
        if (extra && texto.length > extra.largo) {
          return { kind: 'largo', message: 'Usa máximo ' + extra.largo + ' caracteres.' };
        }
        return undefined;
      });
    }, { injector: this.injector });
  }

  protected obtenerValores(formulario: FieldTree<IRegistroCatalogo>): IRegistroCatalogo {
    return {
      codigo: this.normalizarCodigo(String(formulario.codigo().value() ?? '')),
      descripcion: String(formulario.descripcion().value() ?? '').trim(),
      valorExtra: String(formulario.valorExtra().value() ?? '').trim(),
      idRelacion: formulario.idRelacion().value() ?? null,
      activo: formulario.activo().value() !== false,
    };
  }

  private normalizarCodigo(valor: string): string {
    const codigo = valor.trim().toUpperCase();
    const definicion = this.definicion();
    return definicion.codigoNumerico && /^\d+$/.test(codigo) ? codigo.padStart(definicion.largoCodigo, '0') : codigo;
  }

  protected valoresCrear(valores: IRegistroCatalogo): IRegistroCatalogo {
    return { ...valores, activo: true };
  }

  protected valoresActualizar(valores: IRegistroCatalogo): IRegistroCatalogo {
    return valores;
  }
}

import { DatePipe } from '@angular/common';
import { afterNextRender, Component, inject, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { EncabezadoPaginaComponente } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { AgregarFiltroModeloComponente } from '../../componentes/modelos/agregar-filtro-modelo/agregar-filtro-modelo.componente';
import { CAMPOS_FILTRO_MODELO, ETIQUETAS_REVISION_MODELO, SEVERIDAD_REVISION_MODELO } from '../../constantes/ingenieria-producto.constantes';
import { ClaveCatalogoSimple } from '../../modelos/catalogo.interface';
import { CampoFiltroModelo } from '../../modelos/filtro-modelo.interface';
import { EstadoRevisionModelo, IModelo } from '../../modelos/modelo.interface';
import { CatalogosIngenieriaStore } from '../../stores/catalogos-ingenieria.store';
import { fotoPrincipal } from '../../utilidades/fotos.utilidades';
import { ModelosStore } from '../../stores/modelos.store';

const RUTA_MODELOS = '/app/ingenieria-producto/modelos';

@Component({
  selector: 'app-modelos-pagina',
  imports: [SearchInputComponent, DatePipe, FormsModule, PIcon, ButtonDirective, Select, Skeleton, TableModule, Tag, EncabezadoPaginaComponente, AgregarFiltroModeloComponente],
  templateUrl: './modelos.pagina.html',
})
export class ModelosPagina {
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  protected readonly store = inject(ModelosStore);
  protected readonly catalogos = inject(CatalogosIngenieriaStore);

  protected readonly estados: EstadoRevisionModelo[] = ['en-edicion', 'en-revision', 'autorizado'];
  protected readonly etiquetasRevision = ETIQUETAS_REVISION_MODELO;
  protected readonly severidadRevision = SEVERIDAD_REVISION_MODELO;
  protected readonly opcionesRevision = this.estados.map((estado) => ({ etiqueta: ETIQUETAS_REVISION_MODELO[estado], valor: estado }));
  protected readonly opcionesEstatus = [
    { etiqueta: 'Activos e inactivos', valor: 'todos' },
    { etiqueta: 'Activos', valor: 'activos' },
    { etiqueta: 'Inactivos', valor: 'inactivos' },
  ];
  protected readonly filasSkeleton = [1, 2, 3, 4, 5];
  protected readonly fotoPrincipal = fotoPrincipal;

  private readonly buscador = viewChild(SearchInputComponent);

  constructor() {
    afterNextRender(() => this.buscador()?.control.setValue(this.store.busqueda(), { emitEvent: false }));
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'modelos', etiqueta: 'Modelos', deshabilitado: true },
    ]);
    void this.catalogos.cargarTodo();
    void this.store.listar();
  }

  protected limpiarFiltros(): void {
    this.buscador()?.clear();
    this.store.limpiarFiltros();
  }

  protected etiquetaRevision(modelo: IModelo): string {
    return ETIQUETAS_REVISION_MODELO[modelo.estadoRevision];
  }

  protected severidadDe(modelo: IModelo): 'secondary' | 'warn' | 'success' {
    return SEVERIDAD_REVISION_MODELO[modelo.estadoRevision];
  }

  protected etiquetaCampo(campo: CampoFiltroModelo): string {
    return CAMPOS_FILTRO_MODELO.find((item) => item.campo === campo)?.etiqueta ?? campo;
  }

  protected registro(clave: ClaveCatalogoSimple, id: number | null): string {
    return this.catalogos.registrosDe(clave).find((item) => item.id === id)?.descripcion ?? '—';
  }

  protected corrida(id: number | null): { codigo: string; descripcion: string } | null {
    const corrida = this.catalogos.corridas().find((item) => item.id === id);
    return corrida ? { codigo: corrida.codigo, descripcion: corrida.descripcion } : null;
  }

  protected nuevoModelo(): void {
    void this.router.navigateByUrl(RUTA_MODELOS + '/nuevo');
  }

  protected abrir(modelo: IModelo): void {
    void this.router.navigate([RUTA_MODELOS, modelo.id]);
  }
}

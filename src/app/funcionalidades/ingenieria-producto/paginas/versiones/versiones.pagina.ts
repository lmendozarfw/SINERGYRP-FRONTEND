import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { CambiosVersionComponente } from '../../componentes/versiones/cambios-version/cambios-version.componente';
import { TablaVersionesComponente } from '../../componentes/versiones/tabla-versiones/tabla-versiones.componente';
import { IFilaVersion, TipoVersion } from '../../modelos/version.interface';
import { VersionesStore } from '../../stores/versiones.store';

const RUTA_MODELOS = '/app/ingenieria-producto/modelos';
const PASO_DETALLE = 5;
const PASO_LIBERACION = 7;
const TIPOS: TipoVersion[] = ['modelo', 'combinacion'];

@Component({
  selector: 'app-versiones-pagina',
  imports: [
    DatePipe,
    FormsModule,
    PIcon,
    ButtonDirective,
    Select,
    Skeleton,
    EncabezadoPaginaComponente,
    TablaVersionesComponente,
    CambiosVersionComponente,
  ],
  templateUrl: './versiones.pagina.html',
})
export class VersionesPagina {
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  protected readonly store = inject(VersionesStore);

  protected readonly opcionesTipo = [
    { etiqueta: 'Modelo', valor: 'modelo' },
    { etiqueta: 'Combinación', valor: 'combinacion' },
  ];
  protected readonly filasSkeleton = [1, 2, 3, 4, 5];

  protected readonly resumen = computed(() => {
    const conteo = this.store.conteo();
    return conteo.total + (conteo.total === 1 ? ' versión' : ' versiones') + ' · ' + conteo.modelos + ' de modelos · ' + conteo.combinaciones + ' de combinaciones';
  });

  protected readonly nombreSeleccionada = computed(() => {
    const fila = this.store.seleccionada();
    if (!fila) {
      return '';
    }
    return fila.tipo === 'combinacion' ? 'combinación ' + fila.codigoCombinacion : 'modelo ' + fila.codigoModelo;
  });

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'versiones', etiqueta: 'Versiones', deshabilitado: true },
    ]);
    const parametros = this.ruta.snapshot.queryParamMap;
    if (parametros.has('modelo') || parametros.has('tipo')) {
      const modelo = Number(parametros.get('modelo'));
      const tipo = parametros.get('tipo') as TipoVersion | null;
      this.store.aplicarFiltros(modelo || null, tipo && TIPOS.includes(tipo) ? tipo : null);
    }
    void this.store.listar();
  }

  protected abrirEnFicha(fila: IFilaVersion | null): void {
    if (!fila) {
      return;
    }
    const queryParams = fila.tipo === 'combinacion'
      ? { paso: PASO_DETALLE, combinacion: fila.idCombinacion }
      : { paso: PASO_LIBERACION };
    void this.router.navigate([RUTA_MODELOS, fila.idModelo], { queryParams });
  }
}

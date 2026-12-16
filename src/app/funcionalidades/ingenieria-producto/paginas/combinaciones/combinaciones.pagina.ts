import { afterNextRender, Component, inject, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Select } from 'primeng/select';
import { Skeleton } from 'primeng/skeleton';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, EncabezadoPaginaComponente, IslaNotificacionesServicio } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { ConsumoTallaCombinacionComponente } from '../../componentes/combinaciones/consumo-talla-combinacion/consumo-talla-combinacion.componente';
import { ListaMaterialesCombinacionComponente } from '../../componentes/combinaciones/lista-materiales-combinacion/lista-materiales-combinacion.componente';
import { TablaCombinacionesComponente } from '../../componentes/combinaciones/tabla-combinaciones/tabla-combinaciones.componente';
import { ETIQUETAS_ESTADO_COMBINACION, SEVERIDAD_ESTADO_COMBINACION } from '../../constantes/ingenieria-producto.constantes';
import { EstadoCombinacion } from '../../modelos/combinacion.interface';
import { IFilaCombinacion } from '../../modelos/lista-combinaciones.interface';
import { CombinacionesStore } from '../../stores/combinaciones.store';
import { PreferenciasIngenieriaStore } from '../../stores/preferencias-ingenieria.store';
import { AlternarPrecostoComponente } from '../../componentes/comunes/alternar-precosto/alternar-precosto.componente';

const RUTA_MODELOS = '/app/ingenieria-producto/modelos';
const RUTA_COMBINACIONES = '/app/ingenieria-producto/combinaciones';
const SEGMENTO_FICHA_TECNICA = 'ficha-tecnica';
const PASO_DETALLE = 5;

@Component({
  selector: 'app-combinaciones-pagina',
  imports: [SearchInputComponent, 
    FormsModule,
    PIcon,
    ButtonDirective,
    Select,
    Skeleton,
    Tag,
    EncabezadoPaginaComponente,
    TablaCombinacionesComponente,
    ListaMaterialesCombinacionComponente,
    ConsumoTallaCombinacionComponente,
    AlternarPrecostoComponente,
  ],
  templateUrl: './combinaciones.pagina.html',
})
export class CombinacionesPagina {
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CombinacionesStore);
  protected readonly preferencias = inject(PreferenciasIngenieriaStore);

  protected readonly estados: EstadoCombinacion[] = ['borrador', 'liberada', 'obsoleta'];
  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
  protected readonly opcionesEstado = this.estados.map((estado) => ({ etiqueta: ETIQUETAS_ESTADO_COMBINACION[estado], valor: estado }));
  protected readonly filasSkeleton = [1, 2, 3, 4, 5];

  private readonly buscador = viewChild(SearchInputComponent);

  constructor() {
    afterNextRender(() => this.buscador()?.control.setValue(this.store.busqueda(), { emitEvent: false }));
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'combinaciones', etiqueta: 'Combinaciones', deshabilitado: true },
    ]);
    void this.store.listar();
  }

  protected limpiarFiltros(): void {
    this.buscador()?.clear();
    this.store.limpiarFiltros();
  }

  protected abrirEnFicha(fila: IFilaCombinacion): void {
    void this.router.navigate([RUTA_MODELOS, fila.idModelo], { queryParams: { paso: PASO_DETALLE, combinacion: fila.combinacion.id } });
  }

  protected abrirFichaTecnica(fila: IFilaCombinacion): void {
    void this.router.navigate([RUTA_COMBINACIONES, fila.idModelo, fila.combinacion.id, SEGMENTO_FICHA_TECNICA]);
  }

  protected eliminar(fila: IFilaCombinacion): void {
    if (fila.bloqueoEliminar) {
      this.isla.advertencia('No se puede eliminar', fila.bloqueoEliminar);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Eliminar combinación?',
      mensaje: 'Se eliminará ' + fila.codigoConGuiones + ' con su detalle. Esta acción no se puede deshacer.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        const error = await this.store.eliminar(fila);
        if (error) {
          this.isla.error('No se pudo eliminar', error);
        } else {
          this.isla.exito('Combinación eliminada', fila.codigoConGuiones);
        }
      },
    });
  }
}

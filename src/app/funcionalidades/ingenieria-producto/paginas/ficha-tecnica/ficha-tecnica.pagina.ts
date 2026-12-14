import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { EncabezadoPaginaComponente, IslaNotificacionesServicio } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { CabeceraFichaTecnicaComponente } from '../../componentes/ficha-tecnica/cabecera-ficha-tecnica/cabecera-ficha-tecnica.componente';
import { ConsumoTallaFichaTecnicaComponente } from '../../componentes/ficha-tecnica/consumo-talla-ficha-tecnica/consumo-talla-ficha-tecnica.componente';
import { HistorialFichaTecnicaComponente } from '../../componentes/ficha-tecnica/historial-ficha-tecnica/historial-ficha-tecnica.componente';
import { MaterialesFichaTecnicaComponente } from '../../componentes/ficha-tecnica/materiales-ficha-tecnica/materiales-ficha-tecnica.componente';
import { FichaTecnicaStore } from '../../stores/ficha-tecnica.store';

const RUTA_COMBINACIONES = '/app/ingenieria-producto/combinaciones';
const RUTA_MODELOS = '/app/ingenieria-producto/modelos';
const ORIGEN_FICHA = 'ficha';
const PASO_LIBERACION = 7;
const ESPERA_LIBERAR_ENLACE_MS = 1000;

@Component({
  selector: 'app-ficha-tecnica-pagina',
  imports: [
    PIcon,
    ButtonDirective,
    Skeleton,
    EncabezadoPaginaComponente,
    CabeceraFichaTecnicaComponente,
    MaterialesFichaTecnicaComponente,
    ConsumoTallaFichaTecnicaComponente,
    HistorialFichaTecnicaComponente,
  ],
  providers: [FichaTecnicaStore],
  templateUrl: './ficha-tecnica.pagina.html',
})
export class FichaTecnicaPagina {
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  protected readonly store = inject(FichaTecnicaStore);

  protected readonly idModelo = Number(this.ruta.snapshot.paramMap.get('idModelo'));
  protected readonly idCombinacion = Number(this.ruta.snapshot.paramMap.get('idCombinacion'));
  protected readonly desdeFicha = this.ruta.snapshot.queryParamMap.get('origen') === ORIGEN_FICHA;
  protected readonly generadaEn = new Date();

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'combinaciones', etiqueta: 'Combinaciones', ruta: RUTA_COMBINACIONES },
      { llave: 'ficha-tecnica', etiqueta: 'Ficha técnica', deshabilitado: true },
    ]);
    void this.cargar();
  }

  protected cargar(): Promise<void> {
    return this.store.cargar(this.idModelo, this.idCombinacion);
  }

  protected volver(): void {
    if (this.desdeFicha) {
      void this.router.navigate([RUTA_MODELOS, this.idModelo], { queryParams: { paso: PASO_LIBERACION } });
    } else {
      void this.router.navigate([RUTA_COMBINACIONES]);
    }
  }

  protected async descargarPdf(): Promise<void> {
    try {
      const { archivo, nombre } = await this.store.generarPdf();
      const url = URL.createObjectURL(archivo);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = nombre;
      enlace.click();
      setTimeout(() => URL.revokeObjectURL(url), ESPERA_LIBERAR_ENLACE_MS);
      this.isla.exito('PDF generado', nombre);
    } catch (error: unknown) {
      this.isla.error('No se pudo generar el PDF', error instanceof Error ? error.message : undefined);
    }
  }
}

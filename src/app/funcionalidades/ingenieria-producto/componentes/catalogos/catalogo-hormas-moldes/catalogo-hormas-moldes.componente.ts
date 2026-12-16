import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, IslaNotificacionesServicio } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { ETIQUETAS_GENERO, ETIQUETAS_HORMA_MOLDE } from '../../../constantes/ingenieria-producto.constantes';
import { IHorma, IMolde, TipoHormaMolde } from '../../../modelos/horma-molde.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { totalExistencia } from '../../../utilidades/horma-molde.utilidades';

@Component({
  selector: 'app-catalogo-hormas-moldes',
  templateUrl: './catalogo-hormas-moldes.componente.html',
  imports: [SearchInputComponent, PIcon, ButtonDirective, Paginator, Table, Tag],
})
export class CatalogoHormasMoldesComponente implements OnInit {
  private readonly router = inject(Router);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  readonly tipo = input.required<TipoHormaMolde>();

  protected readonly etiquetas = computed(() => ETIQUETAS_HORMA_MOLDE[this.tipo()]);
  protected readonly esHorma = computed(() => this.tipo() === 'horma');
  protected readonly generos = ETIQUETAS_GENERO;
  protected readonly busqueda = signal('');
  protected readonly primeraFila = signal(0);
  protected readonly registrosPorPagina = signal(10);
  protected readonly registros = computed<(IMolde | IHorma)[]>(() => (this.esHorma() ? this.store.hormas() : this.store.moldes()));
  protected readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.registros().filter((registro) => !texto
      || registro.codigo.toLowerCase().includes(texto)
      || registro.descripcion.toLowerCase().includes(texto));
  });
  protected readonly pagina = computed(() => this.filtrados().slice(this.primeraFila(), this.primeraFila() + this.registrosPorPagina()));
  protected readonly columnas = computed(() => (this.esHorma() ? 8 : 5));

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.esHorma() ? this.store.listarHormas() : this.store.listarMoldes(),
      this.store.listarCorridas(),
    ]);
  }

  protected buscar(texto: string): void {
    this.busqueda.set(texto);
    this.primeraFila.set(0);
  }

  protected cambiarPagina(evento: { first?: number; rows?: number }): void {
    this.primeraFila.set(evento.first ?? 0);
    this.registrosPorPagina.set(evento.rows ?? this.registrosPorPagina());
  }

  protected corrida(id: number | null): string {
    return this.store.corridas().find((corrida) => corrida.id === id)?.codigo ?? '—';
  }

  protected total(registro: IMolde): number {
    return totalExistencia(registro.existencias);
  }

  protected horma(registro: IMolde | IHorma): IHorma {
    return registro as IHorma;
  }

  protected nuevo(): void {
    this.router.navigate(['/app/ingenieria-producto', this.etiquetas().ruta, 'nuevo']);
  }

  protected abrir(registro: IMolde): void {
    this.router.navigate(['/app/ingenieria-producto', this.etiquetas().ruta, registro.id]);
  }

  protected async cambiarActivo(registro: IMolde): Promise<void> {
    if (!registro.activo) {
      await this.aplicarActivo(registro, true);
      return;
    }
    const etiquetas = this.etiquetas();
    let usos: number | null = null;
    try {
      usos = (this.esHorma() ? await this.store.modelosConHorma(registro.id!) : await this.store.modelosConMolde(registro.id!)).length;
    } catch {
      usos = null;
    }
    const lo = this.esHorma() ? 'la' : 'lo';
    const textoUsos = usos === null
      ? 'No se pudo consultar qué modelos ' + lo + ' usan; los que ya ' + lo + ' tienen ' + lo + ' conservan.'
      : usos === 0
        ? 'Ningún modelo ' + lo + ' usa.'
        : usos === 1
          ? '1 modelo ' + lo + ' usa y ' + lo + ' conservará.'
          : usos + ' modelos ' + lo + ' usan y ' + lo + ' conservarán.';
    this.confirmacion.mostrar({
      titulo: '¿Desactivar ' + etiquetas.singular + '?',
      mensaje: this.capital(etiquetas.articulo) + ' ' + etiquetas.singular + ' ' + registro.codigo + ' · ' + registro.descripcion + ' ya no se podrá elegir en modelos nuevos. ' + textoUsos + ' Puedes volver a activar' + lo + ' cuando quieras.',
      tipo: 'advertencia',
      textoAceptar: 'Desactivar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.aplicarActivo(registro, false),
    });
  }

  private async aplicarActivo(registro: IMolde, activo: boolean): Promise<void> {
    const etiquetas = this.etiquetas();
    try {
      await (this.esHorma() ? this.store.cambiarActivoHorma(registro.id!, activo) : this.store.cambiarActivoMolde(registro.id!, activo));
      this.isla.exito(this.capital(etiquetas.singular) + ' ' + (activo ? 'activad' : 'desactivad') + (this.esHorma() ? 'a' : 'o'), registro.codigo + ' · ' + registro.descripcion);
    } catch (error: unknown) {
      this.isla.error('No se pudo ' + (activo ? 'activar ' : 'desactivar ') + etiquetas.articulo + ' ' + etiquetas.singular, error instanceof Error ? error.message : undefined);
    }
  }

  private capital(texto: string): string {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}

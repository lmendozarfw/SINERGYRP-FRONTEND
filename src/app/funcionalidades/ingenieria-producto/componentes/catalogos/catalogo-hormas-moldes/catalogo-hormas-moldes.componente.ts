import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, IslaNotificacionesServicio } from '@compartido/componentes';
import { ETIQUETAS_GENERO_HORMA, ETIQUETAS_HORMA_MOLDE } from '../../../constantes/ingenieria-producto.constantes';
import { IHorma, IMolde, TipoHormaMolde } from '../../../modelos/horma-molde.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { totalExistencia } from '../../../utilidades/horma-molde.utilidades';

@Component({
  selector: 'app-catalogo-hormas-moldes',
  templateUrl: './catalogo-hormas-moldes.componente.html',
  imports: [PIcon, ButtonDirective, IconField, InputIcon, InputText, Paginator, Table, Tag],
})
export class CatalogoHormasMoldesComponente implements OnInit {
  private readonly router = inject(Router);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  readonly tipo = input.required<TipoHormaMolde>();

  protected readonly etiquetas = computed(() => ETIQUETAS_HORMA_MOLDE[this.tipo()]);
  protected readonly esHorma = computed(() => this.tipo() === 'horma');
  protected readonly generos = ETIQUETAS_GENERO_HORMA;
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

  protected confirmarEliminar(registro: IMolde): void {
    const etiquetas = this.etiquetas();
    const titulo = etiquetas.singular[0].toUpperCase() + etiquetas.singular.slice(1);
    this.confirmacion.mostrar({
      titulo: '¿Eliminar ' + etiquetas.singular + '?',
      mensaje: 'Se eliminará ' + etiquetas.articulo + ' ' + etiquetas.singular + ' ' + registro.codigo + ' · ' + registro.descripcion + ' con su existencia por talla. Esta acción no se podrá deshacer.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        try {
          await (this.esHorma() ? this.store.eliminarHorma(registro.id!) : this.store.eliminarMolde(registro.id!));
          this.isla.exito(titulo + (this.esHorma() ? ' eliminada' : ' eliminado'));
        } catch (error: unknown) {
          this.isla.error('No se pudo eliminar ' + etiquetas.articulo + ' ' + etiquetas.singular, error instanceof Error ? error.message : undefined);
        }
      },
    });
  }
}

import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, IslaNotificacionesServicio } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { UnidadNegocioStore } from '@funcionalidades/configuracion/stores/unidad-negocio.store';
import { ETIQUETAS_TIPO_UTILIDAD } from '../../../constantes/ingenieria-producto.constantes';
import { IDepartamento } from '../../../modelos/departamento.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { porcentajeAsignado } from '../../../utilidades/departamento.utilidades';

const RUTA_DEPARTAMENTOS = '/app/ingenieria-producto/departamentos';

@Component({
  selector: 'app-catalogo-departamentos',
  templateUrl: './catalogo-departamentos.componente.html',
  imports: [SearchInputComponent, PIcon, ButtonDirective, Paginator, Table, Tag],
})
export class CatalogoDepartamentosComponente implements OnInit {
  private readonly router = inject(Router);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  private readonly unidadesNegocio = inject(UnidadNegocioStore);
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly busqueda = signal('');
  protected readonly primeraFila = signal(0);
  protected readonly registrosPorPagina = signal(10);
  protected readonly departamentosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.store.departamentos().filter((departamento) => !texto
      || departamento.codigo.toLowerCase().includes(texto)
      || departamento.descripcion.toLowerCase().includes(texto)
      || departamento.nombreCorto.toLowerCase().includes(texto));
  });
  protected readonly departamentosPagina = computed(() => this.departamentosFiltrados().slice(this.primeraFila(), this.primeraFila() + this.registrosPorPagina()));

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.store.listarDepartamentos(),
      this.store.listarRegistros('centros-trabajo'),
      this.unidadesNegocio.obtenerParaSelector().catch(() => undefined),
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

  protected unidadNegocio(id: number | null): string {
    if (id === null) {
      return '—';
    }
    return this.unidadesNegocio.unidadesNegocioSelector().find((unidad) => unidad.id === id)?.nombre ?? 'Unidad ' + id;
  }

  protected centrosTexto(departamento: IDepartamento): string {
    const codigos = departamento.centrosTrabajo
      .map((centro) => this.store.registrosDe('centros-trabajo').find((registro) => registro.id === centro.idCentroTrabajo)?.codigo ?? String(centro.idCentroTrabajo));
    return codigos.length ? codigos.join(', ') + ' · ' + porcentajeAsignado(departamento.centrosTrabajo) + '%' : 'Sin centro';
  }

  protected utilidadTexto(departamento: IDepartamento): string {
    if (!departamento.generaUtilidad) {
      return 'Sin utilidad';
    }
    return ETIQUETAS_TIPO_UTILIDAD[departamento.tipoUtilidad] + ' · ' + (departamento.tipoUtilidad === 'importe' ? '$' + departamento.utilidad : departamento.utilidad + '%');
  }

  protected nuevo(): void {
    this.router.navigate([RUTA_DEPARTAMENTOS, 'nuevo']);
  }

  protected abrir(departamento: IDepartamento): void {
    this.router.navigate([RUTA_DEPARTAMENTOS, departamento.id]);
  }

  protected cambiarActivo(departamento: IDepartamento): void {
    if (!departamento.activo) {
      this.aplicarActivo(departamento, true);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Desactivar departamento?',
      mensaje: 'El departamento ' + departamento.codigo + ' · ' + departamento.descripcion + ' ya no se podrá elegir en piezas ni en importes nuevos. Las piezas, modelos y combinaciones que ya lo usan lo conservan. Puedes volver a activarlo cuando quieras.',
      tipo: 'advertencia',
      textoAceptar: 'Desactivar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.aplicarActivo(departamento, false),
    });
  }

  private async aplicarActivo(departamento: IDepartamento, activo: boolean): Promise<void> {
    try {
      await this.store.cambiarActivoDepartamento(departamento.id!, activo);
      this.isla.exito(activo ? 'Departamento activado' : 'Departamento desactivado', departamento.codigo + ' · ' + departamento.descripcion);
    } catch (error: unknown) {
      this.isla.error('No se pudo ' + (activo ? 'activar' : 'desactivar') + ' el departamento', error instanceof Error ? error.message : undefined);
    }
  }
}

import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { AvisoInformativoComponente } from '@compartido/componentes';
import { SearchInputComponent } from '@compartido/componentes/buscador/buscador.componente';
import { IMaterial } from '../../../modelos/material.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { tallasCorrida } from '../../../utilidades/corrida.utilidades';
import { avisoFactorMaterial, factorMaterial, textoFactor, textoPrecioProveedor } from '../../../utilidades/precosto.utilidades';
import { proveedorVigente } from '../../../utilidades/proveedores.utilidades';
import { ProveedoresMaterialComponente } from '../proveedores-material/proveedores-material.componente';
import { auditoriaDe } from '../../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../comunes/auditoria/auditoria.componente';

interface IDatoMaterial {
  etiqueta: string;
  valor: string;
}

@Component({
  selector: 'app-catalogo-materiales',
  templateUrl: './catalogo-materiales.componente.html',
  imports: [PIcon, ButtonDirective, Drawer, Paginator, Table, Tag, AvisoInformativoComponente, SearchInputComponent, ProveedoresMaterialComponente, AuditoriaComponente],
})
export class CatalogoMaterialesComponente implements OnInit {
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly busqueda = signal('');
  protected readonly primeraFila = signal(0);
  protected readonly registrosPorPagina = signal(10);
  protected readonly seleccionado = signal<IMaterial | null>(null);
  protected readonly auditoriaSeleccionado = computed(() => auditoriaDe(this.seleccionado()));

  protected readonly materialesFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.store.materiales().filter((material) => !texto
      || material.codigo.toLowerCase().includes(texto)
      || material.descripcion.toLowerCase().includes(texto)
      || this.familia(material.idFamilia).toLowerCase().includes(texto));
  });
  protected readonly materialesPagina = computed(() => this.materialesFiltrados().slice(this.primeraFila(), this.primeraFila() + this.registrosPorPagina()));

  protected readonly datosSeleccionado = computed<IDatoMaterial[]>(() => {
    const material = this.seleccionado();
    if (!material) {
      return [];
    }
    return [
      { etiqueta: 'Familia', valor: this.familia(material.idFamilia) },
      { etiqueta: 'Estado', valor: material.activo ? 'Activo' : 'Inactivo' },
      { etiqueta: 'Unidad de compra', valor: this.unidadCompleta(material.idUnidadCompra) },
      { etiqueta: 'Unidad de consumo', valor: this.unidadCompleta(material.idUnidadConsumo) },
      { etiqueta: 'Factor de compra a consumo', valor: this.factor(material) },
      { etiqueta: 'Control por corrida', valor: material.controlCorrida ? 'Sí · corrida ' + this.corrida(material.idCorrida) : 'No' },
      { etiqueta: 'Centros de trabajo', valor: this.centrosTexto(material.idsCentrosTrabajo) },
    ];
  });
  protected readonly tallasSeleccionado = computed(() => {
    const material = this.seleccionado();
    return material?.controlCorrida ? tallasCorrida(this.store.corridas().find((corrida) => corrida.id === material.idCorrida)) : [];
  });
  protected readonly unidadCompraSeleccionado = computed(() => this.unidad(this.seleccionado()?.idUnidadCompra ?? null));

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.store.listarMateriales(),
      this.store.listarCorridas(),
      this.store.listarRegistros('unidades-medida'),
      this.store.listarRegistros('centros-trabajo'),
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

  protected familia(id: number | null): string {
    const familia = this.store.familias().find((item) => item.id === id);
    return familia ? familia.codigo + ' · ' + familia.descripcion : '—';
  }

  protected unidad(id: number | null): string {
    return this.store.registrosDe('unidades-medida').find((registro) => registro.id === id)?.codigo ?? '—';
  }

  private unidadCompleta(id: number | null): string {
    const unidad = this.store.registrosDe('unidades-medida').find((registro) => registro.id === id);
    return unidad ? unidad.codigo + ' · ' + unidad.descripcion : '—';
  }

  protected factor(material: IMaterial): string {
    return textoFactor(factorMaterial(material), this.unidad(material.idUnidadCompra), this.unidad(material.idUnidadConsumo));
  }

  protected avisoFactor(material: IMaterial): string | null {
    return avisoFactorMaterial(material, this.store.registrosDe('unidades-medida'));
  }

  protected sinFactor(material: IMaterial): boolean {
    return factorMaterial(material) === null;
  }

  protected centrosTexto(ids: number[]): string {
    return this.store.registrosDe('centros-trabajo').filter((registro) => ids.includes(registro.id!)).map((registro) => registro.codigo).join(', ') || 'Sin centro';
  }

  protected corrida(id: number | null): string {
    return this.store.corridas().find((corrida) => corrida.id === id)?.codigo ?? '—';
  }

  protected precioVigente(material: IMaterial): { proveedor: string; precio: string } | null {
    const proveedor = proveedorVigente(material);
    return proveedor ? { proveedor: proveedor.proveedor, precio: textoPrecioProveedor(proveedor.precio, proveedor.moneda, this.unidad(material.idUnidadCompra)) } : null;
  }

  protected ver(material: IMaterial): void {
    this.seleccionado.set(material);
  }
}

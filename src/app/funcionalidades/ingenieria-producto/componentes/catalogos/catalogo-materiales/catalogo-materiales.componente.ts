import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { form, FormField, maxLength, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MultiSelect } from 'primeng/multiselect';
import { Select } from 'primeng/select';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { IMaterial, IProveedorMaterial, MATERIAL_VACIO } from '../../../modelos/material.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { textoPrecioProveedor } from '../../../utilidades/precosto.utilidades';
import { erroresProveedor, normalizarProveedores, proveedorVigente } from '../../../utilidades/proveedores.utilidades';
import { ProveedoresMaterialComponente } from '../proveedores-material/proveedores-material.componente';

@Component({
  selector: 'app-catalogo-materiales',
  templateUrl: './catalogo-materiales.componente.html',
  imports: [FormField, PIcon, ButtonDirective, Drawer, IconField, InputIcon, InputText, Paginator, MultiSelect, Select, Table, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente, ProveedoresMaterialComponente],
})
export class CatalogoMaterialesComponente implements OnInit {
  private readonly injector = inject(Injector);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly busqueda = signal('');
  protected readonly primeraFila = signal(0);
  protected readonly registrosPorPagina = signal(10);
  protected readonly drawerVisible = signal(false);
  private readonly datos = signal<IMaterial>({ ...MATERIAL_VACIO });
  protected readonly proveedores = signal<IProveedorMaterial[]>([]);
  protected readonly intentoGuardar = signal(false);
  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, 15, { message: 'Usa máximo 15 caracteres.' });
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    required(campo.idUnidadMedida, { message: 'Elige la unidad.' });
    required(campo.familia, { message: 'Elige la familia.' });
  }, { injector: this.injector });

  protected readonly datosId = computed(() => this.datos().id);
  protected readonly opcionesEstado = [
    { etiqueta: 'Activo', valor: true },
    { etiqueta: 'Inactivo', valor: false },
  ];
  protected readonly materialesFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.store.materiales().filter((material) => !texto || material.codigo.toLowerCase().includes(texto) || material.descripcion.toLowerCase().includes(texto) || material.familia.toLowerCase() === texto);
  });
  protected readonly materialesPagina = computed(() => this.materialesFiltrados().slice(this.primeraFila(), this.primeraFila() + this.registrosPorPagina()));

  protected buscar(texto: string): void {
    this.busqueda.set(texto);
    this.primeraFila.set(0);
  }

  protected cambiarPagina(evento: { first?: number; rows?: number }): void {
    this.primeraFila.set(evento.first ?? 0);
    this.registrosPorPagina.set(evento.rows ?? this.registrosPorPagina());
  }
  protected readonly unidades = computed(() => this.store.registrosDe('unidades-medida').map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.id })));
  protected readonly centros = computed(() => this.store.registrosDe('centros-trabajo').map((registro) => ({ etiqueta: registro.codigo + ' · ' + registro.descripcion, valor: registro.id })));
  protected readonly familias = computed(() => this.store.familias().map((familia) => ({ etiqueta: familia.codigo + ' · ' + familia.descripcion, valor: familia.codigo })));
  protected readonly corridasMaterial = computed(() => this.store.corridas().filter((corrida) => corrida.utilizado === 'material').map((corrida) => ({ etiqueta: corrida.codigo + ' · ' + corrida.descripcion, valor: corrida.id })));

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.store.listarMateriales(),
      this.store.listarCorridas(),
      this.store.listarRegistros('unidades-medida'),
      this.store.listarRegistros('centros-trabajo'),
    ]);
  }

  protected unidad(id: number | null): string {
    return this.store.registrosDe('unidades-medida').find((registro) => registro.id === id)?.codigo ?? '—';
  }

  protected centrosTexto(ids: number[]): string {
    return this.store.registrosDe('centros-trabajo').filter((registro) => ids.includes(registro.id!)).map((registro) => registro.codigo).join(', ') || 'Sin centro';
  }

  protected corrida(id: number | null): string {
    return this.store.corridas().find((corrida) => corrida.id === id)?.codigo ?? '—';
  }

  protected precioVigente(material: IMaterial): { proveedor: string; precio: string } | null {
    const proveedor = proveedorVigente(material);
    return proveedor ? { proveedor: proveedor.proveedor, precio: textoPrecioProveedor(proveedor) } : null;
  }

  protected abrir(material?: IMaterial): void {
    this.datos.set({ ...MATERIAL_VACIO, ...material, idsCentrosTrabajo: [...(material?.idsCentrosTrabajo ?? [])] });
    this.proveedores.set((material?.proveedores ?? []).map((proveedor) => ({ ...proveedor })));
    this.intentoGuardar.set(false);
    this.formulario().reset();
    this.drawerVisible.set(true);
  }

  protected async guardar(): Promise<void> {
    this.formulario().markAsTouched();
    this.intentoGuardar.set(true);
    const proveedores = this.proveedores();
    if (this.formulario().invalid() || proveedores.some((proveedor) => erroresProveedor(proveedor, proveedores).length)) {
      return;
    }
    const material = { ...this.datos(), proveedores: normalizarProveedores(proveedores), codigo: this.datos().codigo.trim().toUpperCase(), descripcion: this.datos().descripcion.trim().toUpperCase() };
    try {
      await this.store.guardarMaterial(material);
      this.isla.exito('Material guardado', material.codigo);
      this.drawerVisible.set(false);
    } catch (error: unknown) {
      this.isla.error('No se pudo guardar el material', error instanceof Error ? error.message : undefined);
    }
  }

  protected confirmarEliminar(material: IMaterial): void {
    this.confirmacion.mostrar({
      titulo: '¿Eliminar material?',
      mensaje: 'Se eliminará el material ' + material.codigo + '. Esta acción no se podrá deshacer.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        try {
          await this.store.eliminarMaterial(material.id!);
          this.isla.exito('Material eliminado');
        } catch (error: unknown) {
          this.isla.error('No se pudo eliminar el material', error instanceof Error ? error.message : undefined);
        }
      },
    });
  }
}

import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { BarraAccionesMasivasComponente, CopiarTextoComponente, DialogoConfirmacionServicio, EncabezadoPaginaComponente, EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DatePicker } from 'primeng/datepicker';
import { ApiServicio, AvisosServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';
import { IPaginacion } from '@nucleo/interfaces';
import { IMoneda } from '@funcionalidades/tesoreria/catalogos/modelos/moneda.interface';
import { IGuardarProveedor } from '../servicios/proveedor.servicio';
import { ProveedorStore } from '../stores/proveedor.store';

interface IFilaProveedor {
  id: number;
  codigo: string;
  nombreRazonSocial: string;
  nombreComercial: string;
  rfc: string;
  tipoPersona: string;
  idRegimenFiscal: string;
  estadoProveedor: string;
  limiteCredito: number;
  diasCredito: number;
}

interface IOpcionCatalogo { id: number; codigo: string; descripcion: string; }

@Component({
  selector: 'app-proveedores-pagina',
  imports: [
    DecimalPipe, FormsModule, ButtonDirective, Drawer, IconField, InputIcon, InputText, Select, TableModule, PIcon, Tag,
    EncabezadoPaginaComponente, CopiarTextoComponente, EtiquetaFormularioComponente, MensajeAyudaErrorComponente,
    BarraAccionesMasivasComponente, DatePicker
  ],
  templateUrl: './proveedores.pagina.html',
})
export class ProveedoresPagina {
  private readonly dialogoConfirmacion = inject(DialogoConfirmacionServicio);
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly router = inject(Router);
  private readonly api = inject(ApiServicio);
  private readonly avisos = inject(AvisosServicio);
  protected readonly store = inject(ProveedorStore);

  readonly drawerVisible = signal(false);
  readonly seleccion = signal<IFilaProveedor[]>([]);
  readonly busqueda = signal('');
  readonly alta: IGuardarProveedor = {
    codigo: '', rfc: '', razonSocial: '', nombreComercial: '', tipoPersona: 'Moral', identificadorFiscalExtranjero: '',
    regimenFiscalId: 0, cuentaContable: '', diasCredito: 0, limiteCredito: null, monedaPredeterminadaId: null,
    formaPagoPredeterminadaId: null, metodoPagoPredeterminadoId: null, esPagoContrarrecibo: false, observaciones: ''
  };

  readonly opcionesEstado: IOpcionSelector[] = [
    { etiqueta: 'Activo', valor: 'Activo' },
    { etiqueta: 'Inactivo', valor: 'Inactivo' },
  ];
  readonly opcionesTipoPersona: IOpcionSelector[] = [
    { etiqueta: 'Física', valor: 'Fisica' },
    { etiqueta: 'Moral', valor: 'Moral' },
    { etiqueta: 'Extranjero', valor: 'Extranjero' },
  ];
  readonly opcionesRegimen = signal<{ etiqueta: string; valor: number }[]>([]);
  readonly opcionesMoneda = signal<{ etiqueta: string; valor: number }[]>([]);
  readonly opcionesFormaPago = signal<{ etiqueta: string; valor: number }[]>([]);
  readonly opcionesMetodoPago = signal<{ etiqueta: string; valor: number }[]>([]);

  readonly filas = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.store.lista()
      .map(proveedor => ({
        id: proveedor.id,
        codigo: proveedor.codigo,
        nombreRazonSocial: proveedor.razonSocial,
        nombreComercial: proveedor.nombreComercial ?? '',
        rfc: proveedor.rfc ?? '',
        tipoPersona: '',
        idRegimenFiscal: this.opcionesRegimen().find(opcion => opcion.valor === proveedor.regimenFiscalId)?.etiqueta ?? String(proveedor.regimenFiscalId),
        estadoProveedor: proveedor.activo ? 'Activo' : 'Inactivo',
        limiteCredito: 0,
        diasCredito: proveedor.diasCredito
      }))
      .filter(fila => !texto || `${fila.codigo} ${fila.nombreRazonSocial} ${fila.rfc}`.toLowerCase().includes(texto));
  });

  constructor() {
    this.breadcrumb.configurar([{ llave: 'proveedores', etiqueta: 'Proveedores', ruta: '/app/proveedores', deshabilitado: true }]);
    void this.iniciar();
  }

  severidadEstado(estado: string): 'success' | 'warn' | 'danger' {
    return estado === 'Activo' ? 'success' : estado === 'Inactivo' ? 'danger' : 'warn';
  }

  abrirDrawer(): void { this.drawerVisible.set(true); }
  verProveedor(proveedor: IFilaProveedor): void { this.router.navigate(['/app/proveedores', proveedor.id]); }
  editarProveedor(proveedor: IFilaProveedor): void { this.router.navigate(['/app/proveedores', proveedor.id]); }
  limpiarSeleccion(): void { this.seleccion.set([]); }

  async guardar(): Promise<void> {
    if (!this.alta.codigo.trim() || !this.alta.razonSocial.trim() || !this.alta.regimenFiscalId) return;
    const id = await this.store.crear({
      ...this.alta,
      codigo: this.alta.codigo.trim().toUpperCase(),
      razonSocial: this.alta.razonSocial.trim(),
      rfc: this.alta.rfc?.trim().toUpperCase() || null,
      nombreComercial: this.alta.nombreComercial?.trim() || null,
      cuentaContable: this.alta.cuentaContable?.trim() || null,
      observaciones: this.alta.observaciones?.trim() || null,
      identificadorFiscalExtranjero: this.alta.identificadorFiscalExtranjero?.trim() || null
    });
    if (id === null) return;
    this.avisos.exito('Proveedor creado');
    this.drawerVisible.set(false);
    this.router.navigate(['/app/proveedores', id]);
  }

  eliminar(proveedor?: IFilaProveedor): void {
    const ids = proveedor ? [proveedor.id] : this.seleccion().map(fila => fila.id);
    if (!ids.length) return;
    this.dialogoConfirmacion.mostrar({
      titulo: '¿Eliminar proveedor?',
      mensaje: 'El proveedor quedará inactivo.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => {
        void Promise.all(ids.map(id => this.store.eliminar(id))).then(() => this.limpiarSeleccion());
      },
    });
  }

  private async iniciar(): Promise<void> {
    const [regimenes, formas, metodos, monedas] = await Promise.all([
      firstValueFrom(this.api.get<IOpcionCatalogo[]>('catalogos-sat/regimenes-fiscales/selector')).catch(() => []),
      firstValueFrom(this.api.get<IOpcionCatalogo[]>('catalogos-sat/formas-pago/selector')).catch(() => []),
      firstValueFrom(this.api.get<IOpcionCatalogo[]>('catalogos-sat/metodos-pago/selector')).catch(() => []),
      firstValueFrom(this.api.get<IPaginacion<IMoneda>>('monedas', { pagina: 1, registros: 100 })).catch(() => null)
    ]);
    const opcion = (item: IOpcionCatalogo) => ({ valor: item.id, etiqueta: `${item.codigo} · ${item.descripcion}` });
    this.opcionesRegimen.set(regimenes.map(opcion));
    this.opcionesFormaPago.set(formas.map(opcion));
    this.opcionesMetodoPago.set(metodos.map(opcion));
    this.opcionesMoneda.set((monedas?.elementos ?? []).filter(moneda => moneda.activo && moneda.id != null).map(moneda => ({ valor: moneda.id!, etiqueta: moneda.codigo })));
    await this.store.listar();
  }
}

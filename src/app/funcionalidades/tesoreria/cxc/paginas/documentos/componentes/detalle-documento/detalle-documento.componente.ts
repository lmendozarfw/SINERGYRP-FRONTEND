import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogoConfirmacionServicio } from '@compartido/componentes';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { AvisosServicio } from '@nucleo/servicios';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Tooltip } from 'primeng/tooltip';
import { EstadoDocumentoCxcEnum } from '@funcionalidades/tesoreria/cxc/enumerables/estado-documento-cxc.enum';
import { TipoDocumentoCxcEnum } from '@funcionalidades/tesoreria/cxc/enumerables/tipo-documento-cxc.enum';
import { IDocumentoCxcListado } from '@funcionalidades/tesoreria/cxc/modelos/documento_cxc.interface';
import { ObjetoImpDocumentoCxc } from '@funcionalidades/tesoreria/cxc/modelos/partida-documento-cxc.interface';
import { ICfdiTimbrado } from '@funcionalidades/tesoreria/cxc/modelos/cfdi-timbrado.interface';
import {
  ICrearRelacionDocumentoCxc,
  IDocumentoRelacionadoCxcDetalle,
} from '@funcionalidades/tesoreria/cxc/modelos/documento-relacionado-cxc.interface';
import { IDocumentoRelacionadoCfdiDetalle } from '@funcionalidades/tesoreria/cxc/modelos/documento-relacionado-cfdi.interface';
import { DocumentoRelacionadoCxcServicio } from '@funcionalidades/tesoreria/cxc/servicios/documento-relacionado-cxc.servicio';
import { DocumentoRelacionadoCfdiServicio } from '@funcionalidades/tesoreria/cxc/servicios/documento-relacionado-cfdi.servicio';
import { CopiarTextoComponente } from '@compartido/componentes';

interface RelacionCfdiPendiente {
  idDocumentoRelacionado: string;
  folioRelacionado: string;
  uuidRelacionado: string;
  idTipoRelacionCfdiSat: string;
  tipoRelacionCfdiSat: string;
}

@Component({
  selector: 'app-detalle-documento-cxc',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './detalle-documento.componente.html',
  styleUrl: './detalle-documento.componente.scss',
  imports: [
    ButtonDirective,
    CopiarTextoComponente,
    DatePipe,
    DecimalPipe,
    Drawer,
    FormsModule,
    InputText,
    PIcon,
    Select,
    TableModule,
    Tag,
    Tooltip,
  ],
})
export class DetalleDocumentoCxcComponente {
  readonly visible = input.required<boolean>();
  readonly documento = input<IDocumentoCxcListado | null>(null);
  readonly documentos = input<IDocumentoCxcListado[]>([]);
  readonly cerrarDrawer = output<void>();

  private readonly relacionCxcServicio = inject(DocumentoRelacionadoCxcServicio);
  private readonly relacionCfdiServicio = inject(DocumentoRelacionadoCfdiServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  private readonly avisos = inject(AvisosServicio);

  readonly relacionesErp = signal<IDocumentoRelacionadoCxcDetalle[]>([]);
  readonly relacionesCfdi = signal<IDocumentoRelacionadoCfdiDetalle[]>([]);
  readonly timbradoActual = signal<ICfdiTimbrado | null>(null);
  readonly cargandoRelaciones = signal(false);
  readonly guardandoRelacion = signal(false);
  readonly timbrando = signal(false);
  readonly mostrandoFormularioRelacion = signal(false);
  readonly relacionForm = signal<{
    idDocumentoRelacionado: string | null;
    tipoRelacion: string | null;
    importeRelacionado: number | string | null;
    observaciones: string;
  }>({
    idDocumentoRelacionado: null,
    tipoRelacion: null,
    importeRelacionado: null,
    observaciones: '',
  });

  readonly opcionesTipoRelacionErp = [
    { etiqueta: 'Nota de crédito aplica a documento', valor: 'nota_credito' },
    { etiqueta: 'Nota de cargo aplica a documento', valor: 'nota_cargo' },
    { etiqueta: 'Sustitución de documento', valor: 'sustitucion' },
    { etiqueta: 'Anticipo relacionado', valor: 'anticipo' },
    { etiqueta: 'Otro', valor: 'otro' },
  ];

  readonly opcionesDocumentosRelacionables = computed<IOpcionSelector[]>(() => {
    const actual = this.documento();
    if (!actual) return [];
    const yaRelacionados = new Set(this.relacionesErp().map((r) => r.idDocumentoRelacionado));
    return this.documentos()
      .filter((d) => d.id !== actual.id && !yaRelacionados.has(d.id))
      .map((d) => ({
        etiqueta: `${d.serie} ${d.folio} · ${this.etiquetaTipoDocumento(d.tipoDocumento)} · ${d.cliente}`,
        valor: d.id,
      }));
  });

  readonly puedeTimbrar = computed(() => {
    const doc = this.documento();
    if (!doc) return false;
    return [TipoDocumentoCxcEnum.FACTURA, TipoDocumentoCxcEnum.NOTA_CREDITO, TipoDocumentoCxcEnum.NOTA_CARGO].includes(doc.tipoDocumento)
      && doc.estado !== EstadoDocumentoCxcEnum.CANCELADO;
  });

  readonly tituloDetalle = computed(() => {
    const doc = this.documento();
    return doc ? `${doc.serie} — ${doc.folio}` : 'Detalle del documento';
  });

  constructor() {
    let ultimoId = '';
    effect(() => {
      const visible = this.visible();
      const doc = this.documento();
      if (visible && doc && doc.id !== ultimoId) {
        ultimoId = doc.id;
        void this.cargarRelaciones(doc.id);
      }
      if (!visible) {
        ultimoId = '';
      }
    });
  }

  cerrar(): void {
    this.mostrandoFormularioRelacion.set(false);
    this.resetFormRelacion();
    this.cerrarDrawer.emit();
  }

  onVisibleChange(visible: boolean): void {
    if (!visible) this.cerrar();
  }

  etiquetaTipoDocumento(tipo: TipoDocumentoCxcEnum): string {
    const map: Record<TipoDocumentoCxcEnum, string> = {
      [TipoDocumentoCxcEnum.FACTURA]: 'Factura',
      [TipoDocumentoCxcEnum.COTIZACION]: 'Cotización',
      [TipoDocumentoCxcEnum.NOTA_CREDITO]: 'Nota de crédito',
      [TipoDocumentoCxcEnum.NOTA_CARGO]: 'Nota de cargo',
      [TipoDocumentoCxcEnum.PAGO]: 'Pago',
      [TipoDocumentoCxcEnum.ANTICIPO]: 'Anticipo',
    };
    return map[tipo] ?? '';
  }

  etiquetaEstado(estado: EstadoDocumentoCxcEnum): string {
    const map: Record<EstadoDocumentoCxcEnum, string> = {
      [EstadoDocumentoCxcEnum.BORRADOR]: 'Borrador',
      [EstadoDocumentoCxcEnum.EMITIDO]: 'Emitido',
      [EstadoDocumentoCxcEnum.CANCELADO]: 'Cancelado',
    };
    return map[estado] ?? '';
  }

  severidadEstado(estado: EstadoDocumentoCxcEnum): 'success' | 'warn' | 'danger' {
    if (estado === EstadoDocumentoCxcEnum.EMITIDO) return 'success';
    return estado === EstadoDocumentoCxcEnum.CANCELADO ? 'danger' : 'warn';
  }

  etiquetaObjetoImp(valor: ObjetoImpDocumentoCxc): string {
    const map: Record<ObjetoImpDocumentoCxc, string> = {
      '01': 'No objeto de impuesto',
      '02': 'Sí objeto de impuesto',
      '03': 'Sí objeto, sin desglose',
      '04': 'No obligado al desglose',
    };
    return map[valor] ?? '';
  }

  valorCopiable(valor: string | number | null | undefined): string {
    return valor == null ? '' : String(valor);
  }

  async cargarRelaciones(idDocumento: string): Promise<void> {
    this.cargandoRelaciones.set(true);
    const [erp, cfdi, timbrado] = await Promise.all([
      this.relacionCxcServicio.listar(idDocumento).catch(() => [] as IDocumentoRelacionadoCxcDetalle[]),
      this.relacionCfdiServicio.listar(idDocumento).catch(() => [] as IDocumentoRelacionadoCfdiDetalle[]),
      this.relacionCfdiServicio.obtenerTimbrado(idDocumento).catch(() => null as ICfdiTimbrado | null),
    ]);
    this.relacionesErp.set(erp);
    this.relacionesCfdi.set(cfdi);
    this.timbradoActual.set(timbrado);
    this.cargandoRelaciones.set(false);
  }

  abrirFormularioRelacion(): void { this.mostrandoFormularioRelacion.set(true); }
  cancelarFormularioRelacion(): void { this.mostrandoFormularioRelacion.set(false); this.resetFormRelacion(); }

  actualizarFormRelacion(campo: 'idDocumentoRelacionado' | 'tipoRelacion' | 'importeRelacionado' | 'observaciones', valor: unknown): void {
    this.relacionForm.update((f) => ({ ...f, [campo]: valor }));
  }

  private resetFormRelacion(): void {
    this.relacionForm.set({ idDocumentoRelacionado: null, tipoRelacion: null, importeRelacionado: null, observaciones: '' });
  }

  async guardarRelacion(): Promise<void> {
    const doc = this.documento();
    const form = this.relacionForm();
    if (!doc || !form.idDocumentoRelacionado || !form.tipoRelacion) {
      this.avisos.advertencia('Datos incompletos', 'Selecciona un documento y el tipo de relación.');
      return;
    }
    this.guardandoRelacion.set(true);
    const importeCrudo = form.importeRelacionado;
    const importe = importeCrudo != null && importeCrudo !== '' ? Number(importeCrudo) : undefined;
    const payload: ICrearRelacionDocumentoCxc = {
      idDocumentoRelacionado: form.idDocumentoRelacionado,
      tipoRelacion: form.tipoRelacion,
      importeRelacionado: importe != null && Number.isFinite(importe) ? importe : undefined,
      observaciones: form.observaciones.trim() || undefined,
    };
    try {
      const creada = await this.relacionCxcServicio.crear(doc.id, payload);
      this.relacionesErp.update((lista) => [creada, ...lista]);
      this.avisos.exito('Relación agregada', 'La relación interna se guardó correctamente.');
      this.cancelarFormularioRelacion();
    } catch (e) {
      this.avisos.error('No se pudo guardar', this.mensajeError(e, 'Ocurrió un error al guardar la relación.'));
    } finally {
      this.guardandoRelacion.set(false);
    }
  }

  confirmarQuitarRelacion(relacion: IDocumentoRelacionadoCxcDetalle): void {
    const doc = this.documento();
    if (!doc) return;
    this.confirmacion.mostrar({
      titulo: 'Quitar relación',
      mensaje: `Se quitará la relación con ${relacion.serieRelacionado} ${relacion.folioRelacionado}.`,
      tipo: 'advertencia',
      textoAceptar: 'Quitar',
      alConfirmar: async () => {
        try {
          await this.relacionCxcServicio.eliminar(doc.id, relacion.id);
          this.relacionesErp.update((lista) => lista.filter((r) => r.id !== relacion.id));
          this.avisos.exito('Relación eliminada', 'La relación interna se quitó.');
        } catch (e) {
          this.avisos.error('No se pudo eliminar', this.mensajeError(e, 'Ocurrió un error al eliminar la relación.'));
        }
      },
    });
  }

  etiquetaTipoRelacionErp(valor: string): string {
    return this.opcionesTipoRelacionErp.find((o) => o.valor === valor)?.etiqueta ?? valor;
  }

  async iniciarTimbrado(): Promise<void> {
    const doc = this.documento();
    if (!doc) return;
    if (this.timbradoActual()?.uuid) {
      this.avisos.informacion('Documento timbrado', 'Este documento ya tiene un CFDI timbrado.');
      return;
    }

    const relacionesErp = this.relacionesErp();
    const tipoSat = this.tipoRelacionSatSugerido(doc);
    const pendientes: RelacionCfdiPendiente[] = [];
    const faltantes: string[] = [];

    if (tipoSat && relacionesErp.length > 0) {
      for (const rel of relacionesErp) {
        try {
          const timbreRelacionado = await this.relacionCfdiServicio.obtenerTimbrado(rel.idDocumentoRelacionado);
          if (timbreRelacionado?.uuid) {
            pendientes.push({
              idDocumentoRelacionado: rel.idDocumentoRelacionado,
              folioRelacionado: `${rel.serieRelacionado} ${rel.folioRelacionado}`,
              uuidRelacionado: timbreRelacionado.uuid,
              idTipoRelacionCfdiSat: tipoSat.id,
              tipoRelacionCfdiSat: tipoSat.etiqueta,
            });
          } else {
            faltantes.push(`${rel.serieRelacionado} ${rel.folioRelacionado}`);
          }
        } catch {
          faltantes.push(`${rel.serieRelacionado} ${rel.folioRelacionado} (no se pudo consultar)`);
        }
      }
    }

    if (faltantes.length > 0) {
      this.avisos.error('No se puede timbrar', `Deben timbrarse primero: ${faltantes.join(', ')}.`);
      return;
    }

    const detalleRel = pendientes.length
      ? `\n\nRelaciones CFDI a registrar:\n${pendientes.map((p) => `• ${p.tipoRelacionCfdiSat} → ${p.folioRelacionado} (UUID: ${p.uuidRelacionado})`).join('\n')}`
      : '\n\nNo se detectaron relaciones CFDI que registrar.';

    this.confirmacion.mostrar({
      titulo: 'Timbrar documento',
      mensaje: `Se timbrará ${doc.serie} ${doc.folio}. Las relaciones fiscales solo se registrarán después de un timbrado exitoso.${detalleRel}`,
      tipo: 'pregunta',
      textoAceptar: 'Timbrar',
      alConfirmar: async () => {
        this.timbrando.set(true);
        try {
          const resultado = await this.relacionCfdiServicio.timbrar({
            idDocumento: doc.id,
            relacionesCfdi: pendientes.map((p) => ({ idDocumentoRelacionado: p.idDocumentoRelacionado, idTipoRelacionCfdiSat: p.idTipoRelacionCfdiSat })),
          });
          this.timbradoActual.set(resultado);
          await this.cargarRelaciones(doc.id);
          this.avisos.exito('Documento timbrado', `UUID: ${resultado.uuid}`);
        } catch (e) {
          this.avisos.error('No se pudo timbrar', this.mensajeError(e, 'Ocurrió un error durante el timbrado. No se registraron relaciones CFDI.'));
        } finally {
          this.timbrando.set(false);
        }
      },
    });
  }

  private tipoRelacionSatSugerido(doc: IDocumentoCxcListado): { id: string; etiqueta: string } | null {
    if (doc.tipoDocumento === TipoDocumentoCxcEnum.NOTA_CREDITO) return { id: '01', etiqueta: '01 - Nota de crédito' };
    if (doc.tipoDocumento === TipoDocumentoCxcEnum.NOTA_CARGO) return { id: '02', etiqueta: '02 - Nota de débito' };
    return null;
  }

  private mensajeError(error: unknown, fallback: string): string {
    const e = error as { error?: { message?: string; mensaje?: string }; message?: string };
    return e?.error?.message ?? e?.error?.mensaje ?? e?.message ?? fallback;
  }
}

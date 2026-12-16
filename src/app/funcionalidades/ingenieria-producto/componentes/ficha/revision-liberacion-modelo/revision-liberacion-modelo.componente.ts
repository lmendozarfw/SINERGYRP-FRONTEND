import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import { EtiquetaFormularioComponente, AvisoInformativoComponente } from '@compartido/componentes';
import {
  ETIQUETAS_ESTADO_COMBINACION,
  ETIQUETAS_EVENTO_MODELO,
  ETIQUETAS_REVISION_MODELO,
  SEVERIDAD_ESTADO_COMBINACION,
  SEVERIDAD_REVISION_MODELO,
} from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICombinacion } from '../../../modelos/combinacion.interface';
import { EstadoRevisionModelo, IModelo } from '../../../modelos/modelo.interface';
import { TipoVersion } from '../../../modelos/version.interface';
import { resumenCambios } from '../../../utilidades/version-modelo.utilidades';
import { IPrevisualizacionAutorizacion } from '../../../modelos/casos-uso.interface';
import { auditoriaDe } from '../../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../comunes/auditoria/auditoria.componente';

@Component({
  selector: 'app-revision-liberacion-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, DatePipe, FormsModule, PIcon, ButtonDirective, Dialog, Tag, Textarea, EtiquetaFormularioComponente, AuditoriaComponente],
  templateUrl: './revision-liberacion-modelo.componente.html',
})
export class RevisionLiberacionModeloComponente {
  readonly modelo = input.required<IModelo>();
  readonly faltantes = input<string[]>([]);
  readonly previsualizacion = input<IPrevisualizacionAutorizacion | null>(null);
  readonly puedeAutorizar = input(false);
  readonly puedeLiberar = input(false);
  readonly codigosConGuiones = input.required<Map<number, string>>();
  protected readonly auditorias = computed(() => new Map(this.modelo().combinaciones.map((combinacion) => [combinacion.id, auditoriaDe(combinacion)])));
  readonly materialesCompletos = input.required<Map<number, boolean>>();
  readonly fracciones = input<IRegistroCatalogo[]>([]);
  readonly procesando = input(false);

  readonly enviar = output<void>();
  readonly autorizar = output<void>();
  readonly rechazar = output<string>();
  readonly nuevaVersion = output<void>();
  readonly liberar = output<number>();
  readonly marcarObsoleta = output<number>();
  readonly verVersiones = output<TipoVersion>();
  readonly fichaTecnica = output<number>();

  protected readonly etiquetasRevision = ETIQUETAS_REVISION_MODELO;
  protected readonly severidadRevision = SEVERIDAD_REVISION_MODELO;
  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
  protected readonly etiquetasEvento = ETIQUETAS_EVENTO_MODELO;

  protected readonly dialogoRechazo = signal(false);
  protected readonly motivo = signal('');
  protected readonly intentoRechazo = signal(false);

  protected readonly etapas: { estado: EstadoRevisionModelo; titulo: string; descripcion: string }[] = [
    { estado: 'en-edicion', titulo: 'En edición', descripcion: 'Se capturan corrida, piezas y combinaciones.' },
    { estado: 'en-revision', titulo: 'En revisión', descripcion: 'Se autoriza o se rechaza con motivo.' },
    { estado: 'autorizado', titulo: 'Autorizado', descripcion: 'Crea la versión del modelo; se liberan combinaciones.' },
  ];

  protected readonly indiceEtapa = computed(() => this.etapas.findIndex((etapa) => etapa.estado === this.modelo().estadoRevision));
  protected readonly historial = computed(() => [...this.modelo().historial].reverse());
  protected readonly versiones = computed(() => [...this.modelo().versiones].reverse());
  protected readonly cambiosPendientes = computed(() => {
    const previa = this.previsualizacion();
    return previa && !previa.primera && this.modelo().estadoRevision !== 'autorizado' ? previa : null;
  });
  protected readonly resumenPendientes = computed(() => resumenCambios(this.cambiosPendientes()?.cambios ?? []));

  protected datosConsulta(combinacion: ICombinacion): string[] {
    const fraccion = this.fracciones().find((item) => item.id === combinacion.idFraccionArancelaria);
    return [
      'Fracción ' + (fraccion ? fraccion.codigo : 'sin capturar'),
      'Leyenda ' + (combinacion.leyendaFacturacion ?? 'sin capturar'),
      ...(combinacion.leyendaAdicional ? ['Adicional ' + combinacion.leyendaAdicional] : []),
      'Unidad aduana ' + (combinacion.unidadAduana ?? '—'),
      'Peso de la caja ' + (combinacion.pesoCaja ?? '—'),
    ];
  }

  protected abrirRechazo(): void {
    this.motivo.set('');
    this.intentoRechazo.set(false);
    this.dialogoRechazo.set(true);
  }

  protected confirmarRechazo(): void {
    this.intentoRechazo.set(true);
    if (!this.motivo().trim()) {
      return;
    }
    this.rechazar.emit(this.motivo().trim());
    this.dialogoRechazo.set(false);
  }
}

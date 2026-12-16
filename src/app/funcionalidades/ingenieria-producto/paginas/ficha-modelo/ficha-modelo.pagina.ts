import { Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { Tag } from 'primeng/tag';
import { AsistentePasosAccionesComponente, AsistentePasosComponente, DialogoConfirmacionServicio, EncabezadoPaginaComponente, IPasoAsistente, IslaNotificacionesServicio, AvisoInformativoComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { ETIQUETAS_REVISION_MODELO, SEVERIDAD_REVISION_MODELO } from '../../constantes/ingenieria-producto.constantes';
import { ICombinacion, IValoresCombinacion, ICopiaCombinacion, IAgregarFotosCombinacion, IFotoCombinacion, IGuardarDetalle, IGuardarSku } from '../../modelos/combinacion.interface';
import { IAltaModelo, EstadoRevisionModelo } from '../../modelos/modelo.interface';
import { IPiezaModelo } from '../../modelos/pieza-modelo.interface';
import { TipoVersion, IDialogoVersion } from '../../modelos/version.interface';
import { CatalogosIngenieriaStore } from '../../stores/catalogos-ingenieria.store';
import { FichaModeloStore } from '../../stores/ficha-modelo.store';
import { PreferenciasIngenieriaStore } from '../../stores/preferencias-ingenieria.store';
import {
  CombinacionesModeloComponente,
} from '../../componentes/ficha/combinaciones-modelo/combinaciones-modelo.componente';
import { CorridaModeloComponente } from '../../componentes/ficha/corrida-modelo/corrida-modelo.componente';
import { DatosGeneralesModeloComponente } from '../../componentes/ficha/datos-generales-modelo/datos-generales-modelo.componente';
import { DetalleCombinacionComponente } from '../../componentes/ficha/detalle-combinacion/detalle-combinacion.componente';
import { PiezasModeloComponente } from '../../componentes/ficha/piezas-modelo/piezas-modelo.componente';
import { DialogoVersionComponente } from '../../componentes/comunes/dialogo-version/dialogo-version.componente';
import { resumenCambios } from '../../utilidades/version-modelo.utilidades';
import { RevisionLiberacionModeloComponente } from '../../componentes/ficha/revision-liberacion-modelo/revision-liberacion-modelo.componente';
import { SkuCombinacionComponente } from '../../componentes/ficha/sku-combinacion/sku-combinacion.componente';
import { OpcionesConceptos, IOpcionesDatosGenerales, IOpcionesDetalleCombinacion, IOpcionesPiezasModelo } from '../../modelos/opciones-ficha.interface';

const RUTA_LISTADO = '/app/ingenieria-producto/modelos';
const RUTA_COMBINACIONES = '/app/ingenieria-producto/combinaciones';
const SEGMENTO_FICHA_TECNICA = 'ficha-tecnica';
const RUTA_VERSIONES = '/app/ingenieria-producto/versiones';

const PASOS: (IPasoAsistente & { descripcion: string })[] = [
  { id: 1, titulo: 'Datos generales', descripcion: 'Datos del modelo. Son de solo consulta: vienen de PDP o de la migración.' },
  { id: 2, titulo: 'Corrida', descripcion: 'Corrida del modelo y sus equivalencias, tomadas del catálogo de corridas.' },
  { id: 3, titulo: 'Piezas', descripcion: 'Piezas del modelo con unidad, departamento, corrida, suaje, consumo y rendimiento.' },
  { id: 4, titulo: 'Combinaciones', descripcion: 'Combinaciones del modelo y su código. Copia, elimina o pasa a borrador.' },
  { id: 5, titulo: 'Detalle de combinación', descripcion: 'Materiales, datos técnicos, tamaños de material, consumos por punto e importes por departamento.' },
  { id: 6, titulo: 'SKU y equivalencias', descripcion: 'SKU y equivalencia por talla de cada combinación. Captura manual y opcional.' },
  { id: 7, titulo: 'Revisión y liberación', descripcion: 'Enviar a revisión, autorizar o rechazar, versiones y liberación por combinación.' },
];

@Component({
  selector: 'app-ficha-modelo-pagina',
  imports: [AvisoInformativoComponente, 
    PIcon,
    ButtonDirective,
    Skeleton,
    Tag,
    AsistentePasosComponente,
    AsistentePasosAccionesComponente,
    EncabezadoPaginaComponente,
    DatosGeneralesModeloComponente,
    CorridaModeloComponente,
    PiezasModeloComponente,
    CombinacionesModeloComponente,
    DetalleCombinacionComponente,
    SkuCombinacionComponente,
    RevisionLiberacionModeloComponente,
    DialogoVersionComponente,
  ],
  providers: [FichaModeloStore],
  templateUrl: './ficha-modelo.pagina.html',
})
export class FichaModeloPagina {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  protected readonly store = inject(FichaModeloStore);
  protected readonly catalogos = inject(CatalogosIngenieriaStore);
  protected readonly preferencias = inject(PreferenciasIngenieriaStore);

  protected readonly dialogoVersion = signal<IDialogoVersion | null>(null);
  private accionDialogoVersion: ((motivo: string | null) => Promise<boolean>) | null = null;

  protected readonly idModelo = Number(this.ruta.snapshot.paramMap.get('id')) || null;
  protected readonly pasos = PASOS;
  protected readonly pasoActual = signal(this.pasoInicial());
  protected readonly etiquetasRevision = ETIQUETAS_REVISION_MODELO;

  protected avisoSoloLectura(estado: EstadoRevisionModelo): string {
    const detalle = estado === 'autorizado'
      ? 'Para cambiarlo usa «Nueva versión» en el paso 7. Las combinaciones se liberan en ese mismo paso.'
      : 'Se autoriza o se rechaza en el paso 7.';
    return 'Modelo ' + ETIQUETAS_REVISION_MODELO[estado].toLowerCase() + ' · solo lectura. ' + detalle;
  }
  protected readonly severidadRevision = SEVERIDAD_REVISION_MODELO;

  protected readonly paso = computed(() => PASOS[this.pasoActual() - 1] ?? PASOS[0]);
  protected readonly titulo = computed(() => {
    const modelo = this.store.modelo();
    return modelo ? modelo.codigo + ' · ' + modelo.descripcion : 'Nuevo modelo';
  });

  protected readonly opcionesDatosGenerales = computed<IOpcionesDatosGenerales>(() => ({
    categorias: this.catalogos.registrosDe('categorias'),
    marcas: this.catalogos.registrosDe('marcas'),
    lineas: this.catalogos.registrosDe('lineas'),
    hormas: this.catalogos.hormas(),
    moldes: this.catalogos.moldes(),
    colecciones: this.catalogos.registrosDe('colecciones'),
    corridas: this.catalogos.corridas(),
    piezas: this.catalogos.piezas(),
  }));

  protected readonly opcionesPiezas = computed<IOpcionesPiezasModelo>(() => ({
    piezas: this.catalogos.piezas(),
    unidades: this.catalogos.registrosDe('unidades-medida'),
    departamentos: this.catalogos.departamentos(),
    suajes: this.catalogos.registrosDe('suajes'),
    corridas: this.catalogos.corridas(),
  }));

  protected readonly opcionesDetalle = computed<IOpcionesDetalleCombinacion>(() => ({
    piezas: this.catalogos.piezas(),
    materiales: this.catalogos.materiales(),
    departamentos: this.catalogos.departamentos(),
    unidades: this.catalogos.registrosDe('unidades-medida'),
    corridas: this.catalogos.corridas(),
    centrosCostos: this.catalogos.registrosDe('centros-costos'),
    tiposCambio: this.catalogos.tiposCambio(),
  }));

  protected readonly fraccionesArancelarias = computed(() => this.catalogos.registrosDe('fracciones-arancelarias'));

  protected readonly opcionesConceptos = computed<OpcionesConceptos>(() => ({
    generacion: this.catalogos.registrosDe('generaciones'),
    color: this.catalogos.registrosDe('colores'),
    casco: this.catalogos.registrosDe('cascos'),
    accesorios: this.catalogos.registrosDe('accesorios'),
    marca: this.catalogos.registrosDe('marcas'),
    clasificacion: this.catalogos.registrosDe('clasificaciones'),
    material: this.catalogos.materiales().map((material) => ({
      id: material.id,
      codigo: material.codigo,
      descripcion: material.descripcion,
      valorExtra: '',
      idRelacion: null,
      activo: material.activo,
    })),
  }));

  protected readonly previsualizarCodigo = (valores: IValoresCombinacion) => this.store.codigoPrevio(valores);

  constructor() {
    effect(() => this.configurarBreadcrumb(this.store.modelo()?.codigo ?? null));
    void this.cargar();
  }

  protected async cargar(): Promise<void> {
    if (this.idModelo) {
      await this.store.cargar(this.idModelo);
      const idCombinacion = Number(this.ruta.snapshot.queryParamMap.get('combinacion'));
      if (idCombinacion) {
        this.store.seleccionarCombinacionDetalle(idCombinacion);
      }
    } else {
      await this.store.prepararAlta();
    }
  }

  protected cambiarPaso(paso: number): void {
    if (this.idModelo || paso === 1) {
      this.pasoActual.set(paso);
    }
  }

  protected alContinuar(): void {
    if (!this.idModelo) {
      this.isla.advertencia('Primero crea el modelo', 'Captura los datos generales y presiona «Crear modelo».');
      return;
    }
    if (this.pasoActual() < PASOS.length) {
      this.pasoActual.update((paso) => paso + 1);
    } else {
      this.volverAlListado();
    }
  }

  protected alRegresar(): void {
    this.pasoActual.update((paso) => Math.max(1, paso - 1));
  }

  protected volverAlListado(): void {
    void this.router.navigateByUrl(RUTA_LISTADO);
  }

  protected async crear(alta: IAltaModelo): Promise<void> {
    if (await this.notificar(this.store.crear(alta), 'Modelo creado', 'Continúa con la corrida del modelo.')) {
      void this.router.navigate([RUTA_LISTADO, this.store.modelo()!.id], { queryParams: { paso: 2 } });
    }
  }

  protected cambiarCorrida(idCorrida: number): void {
    void this.notificar(this.store.guardarCorrida(idCorrida), 'Corrida actualizada');
  }

  protected guardarPuntos(puntos: number[]): void {
    void this.notificar(this.store.guardarPuntosProcesados(puntos), 'Tallas a procesar actualizadas');
  }

  protected agregarFotos(archivos: File[]): void {
    void this.notificar(this.store.agregarFotos(archivos), archivos.length === 1 ? 'Foto agregada' : 'Fotos agregadas');
  }

  protected marcarFotoPrincipal(idFoto: number): void {
    void this.notificar(this.store.marcarFotoPrincipal(idFoto), 'Foto principal actualizada');
  }

  protected quitarFoto(idFoto: number): void {
    const foto = this.store.modelo()?.fotos.find((item) => item.id === idFoto);
    this.confirmacion.mostrar({
      titulo: '¿Quitar foto?',
      mensaje: foto?.principal ? 'Es la foto principal: la siguiente foto pasará a ser la principal.' : 'La foto se quitará del modelo.',
      tipo: 'peligro',
      textoAceptar: 'Quitar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.quitarFoto(idFoto), 'Foto quitada'),
    });
  }

  protected subirVideo(archivo: File): void {
    void this.notificar(this.store.subirVideo(archivo), 'Video de proceso guardado');
  }

  protected quitarVideo(): void {
    this.confirmacion.mostrar({
      titulo: '¿Quitar video?',
      mensaje: 'El modelo se quedará sin video de proceso.',
      tipo: 'peligro',
      textoAceptar: 'Quitar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.quitarVideo(), 'Video quitado'),
    });
  }

  protected guardarPiezas(piezas: IPiezaModelo[]): void {
    void this.notificar(this.store.guardarPiezas(piezas), 'Piezas actualizadas');
  }

  protected agregarCombinacion(valores: IValoresCombinacion): void {
    void this.notificar(this.store.agregarCombinacion(valores), 'Combinación agregada', 'Captura su detalle en el paso 5.');
  }

  protected copiarCombinacion(copia: ICopiaCombinacion): void {
    void this.notificar(this.store.copiarCombinacion(copia.idOrigen, copia.valores), 'Combinación copiada', 'Nace en borrador con el detalle de la original, sin SKU ni fotos.');
  }

  protected eliminarCombinacion(combinacion: ICombinacion): void {
    this.confirmacion.mostrar({
      titulo: '¿Eliminar combinación?',
      mensaje: 'Se eliminará ' + this.store.codigosConGuiones().get(combinacion.id) + ' con su detalle. Esta acción no se puede deshacer.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.eliminarCombinacion(combinacion.id), 'Combinación eliminada'),
    });
  }

  protected pasarABorrador(combinacion: ICombinacion): void {
    this.confirmacion.mostrar({
      titulo: 'Pasar combinación a borrador',
      mensaje: 'Podrás cambiar el detalle de ' + this.store.codigosConGuiones().get(combinacion.id) + '. Al liberarla otra vez sube la versión si hubo cambios.',
      textoAceptar: 'Pasar a borrador',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.pasarCombinacionABorrador(combinacion.id), 'Combinación en borrador'),
    });
  }

  protected abrirDetalle(idCombinacion: number): void {
    this.store.seleccionarCombinacionDetalle(idCombinacion);
    this.pasoActual.set(5);
  }

  protected guardarDetalle({ idCombinacion, detalle }: IGuardarDetalle): void {
    void this.notificar(this.store.guardarDetalle(idCombinacion, detalle), 'Detalle guardado');
  }

  protected guardarSku({ idCombinacion, sku, equivalencia }: IGuardarSku): void {
    void this.notificar(this.store.guardarSku(idCombinacion, sku, equivalencia), 'SKU y equivalencia guardados');
  }

  protected agregarFotosCombinacion({ idCombinacion, archivos }: IAgregarFotosCombinacion): void {
    void this.notificar(this.store.agregarFotosCombinacion(idCombinacion, archivos), archivos.length === 1 ? 'Foto agregada' : 'Fotos agregadas');
  }

  protected marcarFotoPrincipalCombinacion({ idCombinacion, idFoto }: IFotoCombinacion): void {
    void this.notificar(this.store.marcarFotoPrincipalCombinacion(idCombinacion, idFoto), 'Foto principal actualizada');
  }

  protected quitarFotoCombinacion({ idCombinacion, idFoto }: IFotoCombinacion): void {
    const foto = this.store.modelo()?.combinaciones.find((item) => item.id === idCombinacion)?.fotos.find((item) => item.id === idFoto);
    this.confirmacion.mostrar({
      titulo: '¿Quitar foto?',
      mensaje: foto?.principal ? 'Es la foto principal: la siguiente foto pasará a ser la principal.' : 'La foto se quitará de la combinación.',
      tipo: 'peligro',
      textoAceptar: 'Quitar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.quitarFotoCombinacion(idCombinacion, idFoto), 'Foto quitada'),
    });
  }

  protected enviarARevision(): void {
    this.confirmacion.mostrar({
      titulo: 'Enviar a revisión',
      mensaje: 'Se enviará el modelo completo: datos, corrida, piezas y combinaciones. Mientras esté en revisión no se puede cambiar.',
      textoAceptar: 'Enviar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.enviarARevision(), 'Modelo enviado a revisión'),
    });
  }

  protected autorizar(): void {
    const previa = this.store.previsualizacionAutorizacion();
    if (!previa) {
      return;
    }
    const mensaje = previa.primera
      ? 'Se autorizará como versión V1. Después podrás liberar sus combinaciones.'
      : previa.sinCambios
        ? 'No hay cambios contra la versión V' + previa.versionAnterior + ': se autoriza y se mantiene la misma versión.'
        : 'Se autorizará como versión V' + previa.version + '. Cambios contra la V' + previa.versionAnterior + ':';
    const exito = previa.sinCambios ? 'Se mantiene la versión V' + previa.version + '.' : 'Versión V' + previa.version + ' registrada.';
    this.abrirDialogoVersion({
      titulo: 'Autorizar modelo',
      mensaje,
      cambios: previa.primera ? [] : resumenCambios(previa.cambios),
      conMotivo: !previa.sinCambios,
      textoAceptar: 'Autorizar',
    }, (motivo) => this.notificar(this.store.autorizar(motivo), 'Modelo autorizado', exito));
  }

  protected rechazar(motivo: string): void {
    void this.notificar(this.store.rechazar(motivo), 'Modelo rechazado', 'Vuelve a edición con el motivo registrado.');
  }

  protected nuevaVersion(): void {
    const actual = this.store.modelo()?.versionAutorizada;
    this.confirmacion.mostrar({
      titulo: 'Nueva versión del modelo',
      mensaje: 'El modelo vuelve a edición para cambiarlo. Al autorizarlo de nuevo se registra la versión V' + ((actual ?? 0) + 1) + ' solo si hubo cambios contra la V' + actual + '.',
      textoAceptar: 'Nueva versión',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.notificar(this.store.nuevaVersion(), 'Modelo en edición', 'Haz los cambios y vuelve a enviarlo a revisión.'),
    });
  }

  protected abrirFichaTecnica(idCombinacion: number): void {
    void this.router.navigate([RUTA_COMBINACIONES, this.store.modelo()!.id, idCombinacion, SEGMENTO_FICHA_TECNICA], { queryParams: { origen: 'ficha' } });
  }

  protected liberar(idCombinacion: number): void {
    const previa = this.store.previsualizarLiberacion(idCombinacion);
    if (typeof previa === 'string') {
      this.isla.advertencia('No se puede liberar', previa);
      return;
    }
    const codigo = this.store.codigosConGuiones().get(idCombinacion);
    const mensaje = previa.sinCambios
      ? 'Se liberará ' + codigo + ' sin cambios contra la versión V' + previa.version + '.'
      : previa.cambios.length
        ? 'Se liberará ' + codigo + ' como versión V' + previa.version + '. Cambios contra la versión liberada:'
        : 'Se liberará ' + codigo + ' (versión V' + previa.version + ').';
    this.abrirDialogoVersion({
      titulo: 'Liberar combinación',
      mensaje,
      cambios: resumenCambios(previa.cambios),
      conMotivo: !previa.sinCambios,
      textoAceptar: 'Liberar',
    }, (motivo) => this.notificar(this.store.liberar(idCombinacion, motivo), 'Combinación liberada', codigo + ' versión V' + previa.version + '.'));
  }

  protected abrirVersiones(tipo: TipoVersion): void {
    void this.router.navigate([RUTA_VERSIONES], { queryParams: { modelo: this.store.modelo()!.id, tipo } });
  }

  protected marcarObsoleta(idCombinacion: number): void {
    const bloqueo = this.store.bloqueoObsoleta(idCombinacion);
    if (bloqueo) {
      this.isla.advertencia('No se puede marcar obsoleta', bloqueo);
      return;
    }
    const codigo = this.store.codigosConGuiones().get(idCombinacion);
    this.abrirDialogoVersion({
      titulo: 'Marcar obsoleta',
      mensaje: 'La combinación ' + codigo + ' quedará obsoleta: ya no se usará. Su detalle y su historial de versiones se conservan.',
      cambios: [],
      conMotivo: true,
      textoAceptar: 'Marcar obsoleta',
    }, (motivo) => this.notificar(this.store.marcarObsoleta(idCombinacion, motivo), 'Combinación obsoleta', codigo));
  }

  protected confirmarDialogoVersion(motivo: string | null): void {
    const accion = this.accionDialogoVersion;
    this.cerrarDialogoVersion();
    void accion?.(motivo);
  }

  protected cerrarDialogoVersion(): void {
    this.dialogoVersion.set(null);
    this.accionDialogoVersion = null;
  }

  private abrirDialogoVersion(dialogo: IDialogoVersion, accion: (motivo: string | null) => Promise<boolean>): void {
    this.accionDialogoVersion = accion;
    this.dialogoVersion.set(dialogo);
  }

  private async notificar(operacion: Promise<boolean>, titulo: string, mensaje?: string): Promise<boolean> {
    const exito = await operacion;
    if (exito) {
      this.isla.exito(titulo, mensaje);
    } else {
      this.isla.error('No se pudo completar', this.store.error() ?? undefined);
    }
    return exito;
  }

  private pasoInicial(): number {
    const paso = Number(this.ruta.snapshot.queryParamMap.get('paso'));
    return this.idModelo && paso >= 1 && paso <= PASOS.length ? paso : 1;
  }

  private configurarBreadcrumb(codigo: string | null): void {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'modelos', etiqueta: 'Modelos', ruta: RUTA_LISTADO },
      { llave: 'modelo', etiqueta: codigo ?? (this.idModelo ? 'Modelo' : 'Nuevo modelo'), deshabilitado: true },
    ]);
  }
}

import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { disabled, form, max, maxLength, min, readonly, required, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { TabsModule } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { EncabezadoPaginaComponente, IslaNotificacionesServicio, AvisoInformativoComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { UnidadNegocioStore } from '@funcionalidades/configuracion/stores/unidad-negocio.store';
import {
  LARGO_CODIGO_DEPARTAMENTO,
  LARGO_CUENTA_DEPARTAMENTO,
  LARGO_NOMBRE_CORTO_DEPARTAMENTO,
  LARGO_NOMBRE_DEPARTAMENTO,
  MAXIMO_DIAS_PROCESO,
  MAXIMO_UTILIDAD_DEPARTAMENTO,
} from '../../constantes/ingenieria-producto.constantes';
import { IOpcionCatalogo } from '../../modelos/catalogo.interface';
import {
  DATOS_DEPARTAMENTO_VACIOS,
  ICentroTrabajoDepartamento,
  IDatosDepartamento,
  IDepartamento,
  IExclusionAvance,
  ISubdepartamento,
  IOpcionUnidadNegocio,
} from '../../modelos/departamento.interface';
import { CatalogosIngenieriaStore } from '../../stores/catalogos-ingenieria.store';
import { IAuditoria } from '../../modelos/auditoria.interface';
import { auditoriaDe, sinAuditoria } from '../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../componentes/comunes/auditoria/auditoria.componente';
import { ModelosStore } from '../../stores/modelos.store';
import { cantidad, contarExclusiones, erroresCentroTrabajo, erroresDepartamento, erroresSubdepartamento, normalizarDepartamento } from '../../utilidades/departamento.utilidades';
import { CentrosTrabajoDepartamentoComponente } from '../../componentes/departamentos/centros-trabajo-departamento/centros-trabajo-departamento.componente';
import { DatosDepartamentoComponente } from '../../componentes/departamentos/datos-departamento/datos-departamento.componente';
import { ExclusionesDepartamentoComponente } from '../../componentes/departamentos/exclusiones-departamento/exclusiones-departamento.componente';
import { SubdepartamentosDepartamentoComponente } from '../../componentes/departamentos/subdepartamentos-departamento/subdepartamentos-departamento.componente';

const RUTA_CATALOGOS = '/app/ingenieria-producto/catalogos';

type PestanaDepartamento = 'datos' | 'subdepartamentos' | 'exclusiones' | 'centros';

@Component({
  selector: 'app-ficha-departamento-pagina',
  templateUrl: './ficha-departamento.pagina.html',
  imports: [AvisoInformativoComponente, 
    PIcon,
    ButtonDirective,
    Skeleton,
    TabsModule,
    Tag,
    EncabezadoPaginaComponente,
    AuditoriaComponente,
    DatosDepartamentoComponente,
    SubdepartamentosDepartamentoComponente,
    ExclusionesDepartamentoComponente,
    CentrosTrabajoDepartamentoComponente,
  ],
})
export class FichaDepartamentoPagina implements OnInit {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly modelosStore = inject(ModelosStore);
  private readonly unidadesNegocioStore = inject(UnidadNegocioStore);
  protected readonly catalogos = inject(CatalogosIngenieriaStore);

  protected readonly idDepartamento = Number(this.ruta.snapshot.paramMap.get('id')) || null;
  protected readonly pestana = signal<PestanaDepartamento>('datos');
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly errorCarga = signal<string | null>(null);
  protected readonly auditoria = signal<IAuditoria | null>(null);
  protected readonly errorUnidades = signal<string | null>(null);
  protected readonly intentoGuardar = signal(false);

  protected readonly datos = signal<IDatosDepartamento>({ ...DATOS_DEPARTAMENTO_VACIOS });
  protected readonly subdepartamentos = signal<ISubdepartamento[]>([]);
  protected readonly exclusiones = signal<IExclusionAvance[]>([]);
  protected readonly centros = signal<ICentroTrabajoDepartamento[]>([]);

  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, LARGO_CODIGO_DEPARTAMENTO, { message: 'Usa máximo ' + LARGO_CODIGO_DEPARTAMENTO + ' dígitos.' });
    validate(campo.codigo, ({ value }) => (!value().trim() || /^\d+$/.test(value().trim()) ? undefined : { kind: 'numero', message: 'El código solo lleva números.' }));
    readonly(campo.codigo, () => this.idDepartamento !== null);
    required(campo.descripcion, { message: 'El nombre es obligatorio.' });
    maxLength(campo.descripcion, LARGO_NOMBRE_DEPARTAMENTO, { message: 'Usa máximo ' + LARGO_NOMBRE_DEPARTAMENTO + ' caracteres.' });
    required(campo.nombreCorto, { message: 'El nombre corto es obligatorio.' });
    maxLength(campo.nombreCorto, LARGO_NOMBRE_CORTO_DEPARTAMENTO, { message: 'Usa máximo ' + LARGO_NOMBRE_CORTO_DEPARTAMENTO + ' caracteres.' });
    validate(campo.diasProceso, ({ value }) => (Number.isInteger(value()) && value() >= 0 && value() <= MAXIMO_DIAS_PROCESO ? undefined : { kind: 'entero', message: 'Escribe un número entero de 0 a ' + MAXIMO_DIAS_PROCESO + '.' }));
    maxLength(campo.cuentaContable, LARGO_CUENTA_DEPARTAMENTO, { message: 'Usa máximo ' + LARGO_CUENTA_DEPARTAMENTO + ' caracteres.' });
    maxLength(campo.cuentaManoObra, LARGO_CUENTA_DEPARTAMENTO, { message: 'Usa máximo ' + LARGO_CUENTA_DEPARTAMENTO + ' caracteres.' });
    disabled(campo.tipoUtilidad, ({ valueOf }) => !valueOf(campo.generaUtilidad));
    disabled(campo.utilidad, ({ valueOf }) => !valueOf(campo.generaUtilidad));
    min(campo.utilidad, 0, { message: 'No puede ser negativa.' });
    max(campo.utilidad, MAXIMO_UTILIDAD_DEPARTAMENTO, { message: 'El monto es demasiado grande.' });
  }, { injector: this.injector });

  protected readonly departamento = computed<IDepartamento>(() => ({
    ...this.datos(),
    id: this.idDepartamento ?? undefined,
    subdepartamentos: this.subdepartamentos(),
    exclusiones: this.exclusiones(),
    centrosTrabajo: this.centros(),
  }));
  protected readonly titulo = computed(() => this.datos().descripcion.trim() || (this.idDepartamento ? 'Departamento' : 'Nuevo departamento'));
  protected readonly subtitulo = computed(() => {
    const datos = this.datos();
    return [
      datos.codigo.trim() || 'Sin código',
      datos.nombreCorto.trim().toUpperCase() || 'sin nombre corto',
      cantidad(datos.diasProceso || 0, 'día de proceso', 'días de proceso'),
      cantidad(this.subdepartamentos().length, 'subdepartamento', 'subdepartamentos'),
    ].join(' · ');
  });
  protected readonly textoExclusiones = computed(() =>
    'Excluye ' + cantidad(contarExclusiones(this.exclusiones(), 'linea'), 'línea', 'líneas') + ' y '
    + cantidad(contarExclusiones(this.exclusiones(), 'modelo'), 'modelo', 'modelos') + ' del avance');
  protected readonly erroresGenerales = computed(() => erroresDepartamento(this.departamento()));
  protected readonly subdepartamentosConError = computed(() => this.subdepartamentos().some((item) => erroresSubdepartamento(item, this.subdepartamentos()).length));
  protected readonly centrosConError = computed(() => this.centros().some((centro) => erroresCentroTrabajo(centro).length));

  protected readonly opcionesUnidades = computed<IOpcionUnidadNegocio[]>(() =>
    this.unidadesNegocioStore.unidadesNegocioSelector().map((unidad) => ({ etiqueta: unidad.nombre, valor: unidad.id })));
  protected readonly opcionesLineas = computed<IOpcionCatalogo[]>(() =>
    this.catalogos.registrosDe('lineas').map((registro) => ({ id: registro.id!, codigo: registro.codigo, etiqueta: registro.descripcion })));
  protected readonly opcionesCentros = computed<IOpcionCatalogo[]>(() =>
    this.catalogos.registrosDe('centros-trabajo').map((registro) => ({ id: registro.id!, codigo: registro.codigo, etiqueta: registro.descripcion })));
  protected readonly opcionesModelos = computed<IOpcionCatalogo[]>(() =>
    this.modelosStore.modelos().map((modelo) => ({ id: modelo.id, codigo: modelo.codigo, etiqueta: modelo.descripcion })));

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'catalogos', etiqueta: 'Catálogos', ruta: RUTA_CATALOGOS },
      { llave: 'departamento', etiqueta: this.idDepartamento ? 'Departamento' : 'Nuevo departamento', deshabilitado: true },
    ]);
  }

  async ngOnInit(): Promise<void> {
    await Promise.all([
      this.catalogos.listarRegistros('lineas'),
      this.catalogos.listarRegistros('centros-trabajo'),
      this.modelosStore.listar(),
      this.cargarUnidades(),
      this.cargar(),
    ]);
  }

  protected async cargar(): Promise<void> {
    if (!this.idDepartamento) {
      return;
    }
    this.cargando.set(true);
    this.errorCarga.set(null);
    try {
      const departamento = await this.catalogos.obtenerDepartamento(this.idDepartamento);
      const { id, subdepartamentos, exclusiones, centrosTrabajo, ...datos } = sinAuditoria(departamento);
      this.auditoria.set(auditoriaDe(departamento));
      this.datos.set({ ...DATOS_DEPARTAMENTO_VACIOS, ...datos });
      this.subdepartamentos.set(subdepartamentos.map((item) => ({ ...item })));
      this.exclusiones.set(exclusiones.map((item) => ({ ...item })));
      this.centros.set(centrosTrabajo.map((item) => ({ ...item })));
      this.formulario().reset();
    } catch (error: unknown) {
      this.errorCarga.set(error instanceof Error ? error.message : 'No se pudo cargar el departamento.');
    } finally {
      this.cargando.set(false);
    }
  }

  protected async cargarUnidades(): Promise<void> {
    this.errorUnidades.set(null);
    try {
      await this.unidadesNegocioStore.obtenerParaSelector();
    } catch {
      this.errorUnidades.set('No se pudieron cargar las unidades de negocio.');
    }
  }

  protected cambiarPestana(valor: string | number | undefined): void {
    this.pestana.set((valor ?? 'datos') as PestanaDepartamento);
  }

  protected async guardar(): Promise<void> {
    this.formulario().markAsTouched();
    this.intentoGuardar.set(true);
    if (this.formulario().invalid()) {
      this.pestana.set('datos');
      this.isla.advertencia('Revisa los campos', 'Corrige los datos del departamento antes de guardar.');
      return;
    }
    if (this.erroresGenerales().length) {
      this.pestana.set(this.subdepartamentosConError() ? 'subdepartamentos' : 'centros');
      this.isla.advertencia('Revisa los campos', this.erroresGenerales()[0]);
      return;
    }
    const departamento = normalizarDepartamento(this.departamento());
    this.guardando.set(true);
    try {
      await this.catalogos.guardarDepartamento(departamento);
      this.isla.exito('Departamento guardado', departamento.codigo + ' · ' + departamento.descripcion);
      this.volver();
    } catch (error: unknown) {
      this.isla.error('No se pudo guardar el departamento', error instanceof Error ? error.message : undefined);
    } finally {
      this.guardando.set(false);
    }
  }

  protected volver(): void {
    this.router.navigate([RUTA_CATALOGOS], { queryParams: { catalogo: 'departamentos' } });
  }
}

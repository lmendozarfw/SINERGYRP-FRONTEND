import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { form, maxLength, readonly, required, validate } from '@angular/forms/signals';
import { ActivatedRoute, Router } from '@angular/router';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Skeleton } from 'primeng/skeleton';
import { TabsModule } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { EncabezadoPaginaComponente, IslaNotificacionesServicio } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import {
  ETIQUETAS_GENERO,
  ETIQUETAS_HORMA_MOLDE,
  LARGO_CODIGO_HORMA_MOLDE,
  LARGO_DESCRIPCION_HORMA_MOLDE,
  LARGO_TIPO_FAMILIA_HORMA,
  MAXIMO_EXISTENCIA_TALLA,
  MAXIMO_MINUTOS_VUELTA_HORMA,
  MAXIMO_PARES_DIA_HORMA,
} from '../../constantes/ingenieria-producto.constantes';
import { DATOS_HORMA_MOLDE_VACIOS, IDatosHormaMolde, IHorma, IModeloUso, TipoHormaMolde, IOpcionCorridaHormaMolde } from '../../modelos/horma-molde.interface';
import { CatalogosIngenieriaStore } from '../../stores/catalogos-ingenieria.store';
import { IAuditoria } from '../../modelos/auditoria.interface';
import { auditoriaDe } from '../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../componentes/comunes/auditoria/auditoria.componente';
import { tallasCorrida } from '../../utilidades/corrida.utilidades';
import { ajustarExistencias, construirRegistro, datosDeRegistro, tallasConError, totalExistencia } from '../../utilidades/horma-molde.utilidades';
import { DatosHormaMoldeComponente } from '../../componentes/hormas-moldes/datos-horma-molde/datos-horma-molde.componente';
import { ExistenciasHormaMoldeComponente } from '../../componentes/hormas-moldes/existencias-horma-molde/existencias-horma-molde.componente';
import { ModelosUsoHormaMoldeComponente } from '../../componentes/hormas-moldes/modelos-uso-horma-molde/modelos-uso-horma-molde.componente';

const RUTA_CATALOGOS = '/app/ingenieria-producto/catalogos';

type PestanaHormaMolde = 'datos' | 'existencia' | 'modelos';

function entero(valor: number, maximo: number): boolean {
  return Number.isInteger(valor) && valor >= 0 && valor <= maximo;
}

@Component({
  selector: 'app-ficha-horma-molde-pagina',
  templateUrl: './ficha-horma-molde.pagina.html',
  imports: [
    PIcon,
    ButtonDirective,
    Skeleton,
    TabsModule,
    Tag,
    EncabezadoPaginaComponente,
    AuditoriaComponente,
    DatosHormaMoldeComponente,
    ExistenciasHormaMoldeComponente,
    ModelosUsoHormaMoldeComponente,
  ],
})
export class FichaHormaMoldePagina implements OnInit {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  protected readonly catalogos = inject(CatalogosIngenieriaStore);

  protected readonly tipo: TipoHormaMolde = this.ruta.snapshot.data['tipo'] === 'molde' ? 'molde' : 'horma';
  protected readonly esHorma = this.tipo === 'horma';
  protected readonly etiquetas = ETIQUETAS_HORMA_MOLDE[this.tipo];
  protected readonly id = Number(this.ruta.snapshot.paramMap.get('id')) || null;
  protected readonly pestana = signal<PestanaHormaMolde>('datos');
  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly errorCarga = signal<string | null>(null);
  protected readonly auditoria = signal<IAuditoria | null>(null);
  protected readonly intentoGuardar = signal(false);
  protected readonly modelosUso = signal<IModeloUso[]>([]);
  protected readonly cargandoModelos = signal(false);
  protected readonly errorModelos = signal<string | null>(null);

  protected readonly datos = signal<IDatosHormaMolde>({ ...DATOS_HORMA_MOLDE_VACIOS });
  private readonly existenciasCapturadas = signal<number[]>([]);

  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, LARGO_CODIGO_HORMA_MOLDE, { message: 'Usa máximo ' + LARGO_CODIGO_HORMA_MOLDE + ' caracteres.' });
    readonly(campo.codigo, () => this.id !== null);
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    maxLength(campo.descripcion, LARGO_DESCRIPCION_HORMA_MOLDE, { message: 'Usa máximo ' + LARGO_DESCRIPCION_HORMA_MOLDE + ' caracteres.' });
    required(campo.idCorrida, { message: 'Elige la corrida.' });
    maxLength(campo.tipo, LARGO_TIPO_FAMILIA_HORMA, { message: 'Usa máximo ' + LARGO_TIPO_FAMILIA_HORMA + ' caracteres.' });
    maxLength(campo.familia, LARGO_TIPO_FAMILIA_HORMA, { message: 'Usa máximo ' + LARGO_TIPO_FAMILIA_HORMA + ' caracteres.' });
    validate(campo.paresDia, ({ value }) => (entero(value() ?? 0, MAXIMO_PARES_DIA_HORMA) ? undefined : { kind: 'entero', message: 'Escribe un entero de 0 a ' + MAXIMO_PARES_DIA_HORMA + '.' }));
    validate(campo.minutosVuelta, ({ value }) => (entero(value() ?? 0, MAXIMO_MINUTOS_VUELTA_HORMA) ? undefined : { kind: 'entero', message: 'Escribe un entero de 0 a ' + MAXIMO_MINUTOS_VUELTA_HORMA + '.' }));
  }, { injector: this.injector });

  protected readonly corrida = computed(() => this.catalogos.corridas().find((item) => item.id === this.datos().idCorrida) ?? null);
  protected readonly tallas = computed(() => tallasCorrida(this.corrida()));
  protected readonly tallaBase = computed(() => {
    const corrida = this.corrida();
    return corrida ? corrida.tallaBase : null;
  });
  protected readonly existencias = computed(() => ajustarExistencias(this.existenciasCapturadas(), this.tallas().length));
  protected readonly total = computed(() => totalExistencia(this.existencias()));
  protected readonly erroresExistencia = computed(() => tallasConError(this.existencias(), this.tallas()));
  protected readonly opcionesCorridas = computed<IOpcionCorridaHormaMolde[]>(() =>
    this.catalogos.corridas().map((corrida) => ({ etiqueta: corrida.codigo + ' · ' + corrida.descripcion, valor: corrida.id! })));
  protected readonly titulo = computed(() => this.datos().descripcion.trim() || (this.id ? this.capital(this.etiquetas.singular) : this.esHorma ? 'Nueva horma' : 'Nuevo molde'));
  protected readonly subtitulo = computed(() => {
    const datos = this.datos();
    const partes = [
      datos.codigo.trim().toUpperCase() || 'Sin código',
      'Corrida ' + (this.corrida()?.codigo ?? 'sin elegir'),
    ];
    if (this.esHorma) {
      partes.push(ETIQUETAS_GENERO[datos.genero], (datos.paresDia || 0) + ' pares por día');
    }
    partes.push('existencia ' + this.total() + ' pares');
    return partes.join(' · ');
  });
  protected readonly textoUso = this.esHorma ? 'usan esta horma' : 'usan este molde';

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'catalogos', etiqueta: 'Catálogos', ruta: RUTA_CATALOGOS },
      { llave: this.tipo, etiqueta: this.id ? this.capital(this.etiquetas.singular) : this.esHorma ? 'Nueva horma' : 'Nuevo molde', deshabilitado: true },
    ]);
  }

  async ngOnInit(): Promise<void> {
    await Promise.all([this.catalogos.listarCorridas(), this.cargar()]);
    if (!this.id && this.datos().idCorrida === null) {
      const primera = this.catalogos.corridas().find((corrida) => corrida.utilizado === 'modelo') ?? this.catalogos.corridas()[0];
      if (primera) {
        this.datos.update((datos) => ({ ...datos, idCorrida: primera.id! }));
      }
    }
  }

  protected async cargar(): Promise<void> {
    if (!this.id) {
      return;
    }
    this.cargando.set(true);
    this.errorCarga.set(null);
    try {
      const registro = this.esHorma ? await this.catalogos.obtenerHorma(this.id) : await this.catalogos.obtenerMolde(this.id);
      this.datos.set(datosDeRegistro(registro));
      this.auditoria.set(auditoriaDe(registro));
      this.existenciasCapturadas.set([...registro.existencias]);
      this.formulario().reset();
      await this.cargarModelos();
    } catch (error: unknown) {
      this.errorCarga.set(error instanceof Error ? error.message : 'No se pudo cargar ' + this.etiquetas.articulo + ' ' + this.etiquetas.singular + '.');
    } finally {
      this.cargando.set(false);
    }
  }

  protected async cargarModelos(): Promise<void> {
    if (!this.id) {
      return;
    }
    this.cargandoModelos.set(true);
    this.errorModelos.set(null);
    try {
      this.modelosUso.set(this.esHorma ? await this.catalogos.modelosConHorma(this.id) : await this.catalogos.modelosConMolde(this.id));
    } catch {
      this.errorModelos.set('No se pudo consultar qué modelos ' + this.textoUso + '.');
    } finally {
      this.cargandoModelos.set(false);
    }
  }

  protected cambiarExistencias(existencias: number[]): void {
    this.existenciasCapturadas.update((anteriores) => [...existencias, ...anteriores.slice(existencias.length)]);
  }

  protected cambiarPestana(valor: string | number | undefined): void {
    this.pestana.set((valor ?? 'datos') as PestanaHormaMolde);
  }

  protected async guardar(): Promise<void> {
    this.formulario().markAsTouched();
    this.intentoGuardar.set(true);
    if (this.formulario().invalid()) {
      this.pestana.set('datos');
      this.isla.advertencia('Revisa los campos', 'Corrige los datos antes de guardar.');
      return;
    }
    const conError = this.erroresExistencia();
    if (conError.length) {
      this.pestana.set('existencia');
      this.isla.advertencia('Revisa la existencia', 'Cada talla lleva un entero de 0 a ' + MAXIMO_EXISTENCIA_TALLA + '. Revisa: ' + conError.join(', ') + '.');
      return;
    }
    const registro = construirRegistro(this.tipo, this.datos(), this.existencias(), this.id);
    this.guardando.set(true);
    try {
      if (this.esHorma) {
        await this.catalogos.guardarHorma(registro as IHorma);
      } else {
        await this.catalogos.guardarMolde(registro);
      }
      this.isla.exito(this.capital(this.etiquetas.singular) + ' ' + registro.codigo + (this.esHorma ? ' guardada' : ' guardado'), registro.descripcion);
      this.volver();
    } catch (error: unknown) {
      this.isla.error('No se pudo guardar ' + this.etiquetas.articulo + ' ' + this.etiquetas.singular, error instanceof Error ? error.message : undefined);
    } finally {
      this.guardando.set(false);
    }
  }

  protected volver(): void {
    this.router.navigate([RUTA_CATALOGOS], { queryParams: { catalogo: this.etiquetas.plural } });
  }

  private capital(texto: string): string {
    return texto[0].toUpperCase() + texto.slice(1);
  }
}

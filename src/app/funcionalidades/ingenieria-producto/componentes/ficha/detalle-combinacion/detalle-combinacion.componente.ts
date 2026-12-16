import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { Dialog } from 'primeng/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tab, TabList, TabPanel, TabPanels, Tabs } from 'primeng/tabs';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente } from '@compartido/componentes';
import {
  ETIQUETAS_ESTADO_COMBINACION,
  IMPORTE_MAXIMO_COMBINACION,
  INTERVALO_CENTRAL_MAXIMO,
  PORCENTAJE_CENTRAL_MAXIMO,
  PORCENTAJE_PUNTO_MAXIMO,
  PORCENTAJE_PUNTO_MINIMO,
  SEVERIDAD_ESTADO_COMBINACION,
} from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICombinacion, IDetalleCombinacion, IDetallePiezaCombinacion, IEquivalenciaCombinacion } from '../../../modelos/combinacion.interface';
import { ICorrida } from '../../../modelos/corrida.interface';
import { IDepartamento } from '../../../modelos/departamento.interface';
import { IMaterial } from '../../../modelos/material.interface';
import { IPiezaModelo } from '../../../modelos/pieza-modelo.interface';
import { IPieza } from '../../../modelos/pieza.interface';
import {
  aplicarPorcentajeCentral,
  claveImporte,
  consumoTalla,
  copiarDetalle,
  equivalenciasDe,
  erroresImportes,
  grupoPieza,
  materialGeneral,
  materialesPermitidos,
  porcentajesBase,
} from '../../../utilidades/combinacion.utilidades';
import { tallasCorrida } from '../../../utilidades/corrida.utilidades';
import {
  avisosPrecosto,
  precostoPiezas,
  tallasMaterialBase,
  textoTiposCambio,
  renglonesImporte,
  textoCosto,
  textoImportesPrecosto,
  textoMaterialesPrecosto,
  textoPrecio,
  textoTotalPrecosto,
} from '../../../utilidades/precosto.utilidades';
import { IRenglonPrecosto } from '../../../modelos/precosto.interface';
import { ITipoCambioPrecosto } from '../../../modelos/tipo-cambio.interface';
import { AlternarPrecostoComponente } from '../../comunes/alternar-precosto/alternar-precosto.componente';

export interface IOpcionesDetalleCombinacion {
  piezas: IPieza[];
  materiales: IMaterial[];
  departamentos: IDepartamento[];
  unidades: IRegistroCatalogo[];
  corridas: ICorrida[];
  centrosCostos: IRegistroCatalogo[];
  tiposCambio: ITipoCambioPrecosto[];
}

export interface IGuardarDetalle {
  idCombinacion: number;
  detalle: IDetalleCombinacion;
}

interface IOpcionMaterial {
  etiqueta: string;
  valor: string;
}

@Component({
  selector: 'app-detalle-combinacion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, FormsModule, PIcon, ButtonDirective, Checkbox, Dialog, InputNumber, InputText, Select, Tabs, TabList, Tab, TabPanels, TabPanel, Tag, EtiquetaFormularioComponente, AlternarPrecostoComponente],
  templateUrl: './detalle-combinacion.componente.html',
})
export class DetalleCombinacionComponente {
  readonly combinaciones = input.required<ICombinacion[]>();
  readonly combinacion = input<ICombinacion | null>(null);
  readonly codigosConGuiones = input.required<Map<number, string>>();
  readonly piezasModelo = input.required<IPiezaModelo[]>();
  readonly opciones = input.required<IOpcionesDetalleCombinacion>();
  readonly tallas = input.required<string[]>();
  readonly tallaBase = input('');
  readonly tallasProcesadas = input<string[]>([]);
  readonly modeloEditable = input(false);
  readonly procesando = input(false);
  readonly mostrarPrecosto = input(true);

  readonly seleccionar = output<number>();
  readonly alternarPrecosto = output<void>();
  readonly guardar = output<IGuardarDetalle>();

  protected readonly etiquetasEstado = ETIQUETAS_ESTADO_COMBINACION;
  protected readonly severidadEstado = SEVERIDAD_ESTADO_COMBINACION;
  protected readonly porcentajeMinimo = PORCENTAJE_PUNTO_MINIMO;
  protected readonly porcentajeMaximo = PORCENTAJE_PUNTO_MAXIMO;
  protected readonly porcentajeCentralMaximo = PORCENTAJE_CENTRAL_MAXIMO;
  protected readonly intervaloMaximo = INTERVALO_CENTRAL_MAXIMO;
  protected readonly importeMaximo = IMPORTE_MAXIMO_COMBINACION;

  protected readonly nuevoDepartamento = signal<number | null>(null);
  protected readonly nuevoCentro = signal<number | null>(null);
  protected readonly nuevoImporte = signal<number | null>(null);
  protected readonly errorNuevoImporte = signal<string | null>(null);

  protected readonly subpaso = signal('materiales');
  protected readonly dialogoCentral = signal(false);
  protected readonly porcentajeCentral = signal<number | null>(2);
  protected readonly intervaloCentral = signal<number | null>(1);
  protected readonly errorCentral = signal<string | null>(null);

  protected readonly opcionesCombinacion = computed(() => this.combinaciones().map((combinacion) => ({
    etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado],
    valor: combinacion.id,
  })));

  protected readonly editable = computed(() => this.modeloEditable() && this.combinacion()?.estado === 'borrador');

  protected readonly dialogoCopia = signal(false);
  protected readonly idOrigenCopia = signal<number | null>(null);
  protected readonly avisoCopia = linkedSignal<ICombinacion | null, string | null>({ source: () => this.combinacion(), computation: () => null });

  protected readonly opcionesOrigen = computed(() => this.combinaciones()
    .filter((combinacion) => combinacion.id !== this.combinacion()?.id)
    .map((combinacion) => {
      const conMaterial = combinacion.detalle.piezas.some((pieza) => pieza.codigoMaterial);
      return {
        etiqueta: (this.codigosConGuiones().get(combinacion.id) ?? combinacion.codigo) + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado] + (conMaterial ? '' : ' · sin materiales'),
        valor: combinacion.id,
        deshabilitada: !conMaterial,
      };
    }));

  private readonly catalogoPiezas = computed(() => new Map(this.opciones().piezas.map((pieza) => [pieza.id!, pieza])));
  private readonly piezasMaterial = computed(() => this.piezasModelo().filter((pieza) => this.catalogoPiezas().get(pieza.idPieza)?.tipo !== 'concepto'));

  protected readonly detalle = linkedSignal<IDetalleCombinacion>(() => this.normalizar(this.combinacion()?.detalle ?? null));

  protected readonly hayCambios = computed(() => {
    const combinacion = this.combinacion();
    return !!combinacion && JSON.stringify(this.normalizar(combinacion.detalle)) !== JSON.stringify(this.detalle());
  });

  protected readonly grupos = computed(() => {
    const opciones = this.opciones();
    const grupos = new Map<string, { clave: string; titulo: string; piezas: IPiezaModelo[]; permitidos: IOpcionMaterial[]; aviso: string | null }>();
    for (const pieza of this.piezasMaterial()) {
      const clave = grupoPieza(pieza);
      if (!grupos.has(clave)) {
        const departamento = opciones.departamentos.find((item) => item.id === pieza.idDepartamento);
        const unidad = opciones.unidades.find((item) => item.id === pieza.idUnidadMedida)?.codigo ?? 'sin unidad';
        const permitidos = materialesPermitidos(pieza, opciones.materiales, opciones.departamentos).map((material) => ({ etiqueta: material.codigo + ' · ' + material.descripcion, valor: material.codigo }));
        grupos.set(clave, {
          clave,
          titulo: (departamento?.descripcion ?? 'Sin departamento') + ' · ' + unidad,
          piezas: [],
          permitidos,
          aviso: this.avisoGrupo(departamento, pieza.idUnidadMedida, permitidos.length),
        });
      }
      grupos.get(clave)!.piezas.push(pieza);
    }
    return [...grupos.values()];
  });

  protected readonly precosto = computed(() => {
    const consumos = new Map(this.piezasModelo().map((pieza) => [pieza.id, pieza.consumo]));
    const opciones = this.opciones();
    const tallas = tallasMaterialBase(this.detalle(), this.tallas(), this.tallaBase());
    return precostoPiezas(
      this.detalle().piezas.map((pieza) => ({ idPiezaModelo: pieza.idPiezaModelo, codigoMaterial: pieza.codigoMaterial, consumo: consumos.get(pieza.idPiezaModelo) ?? 0, tallaMaterial: tallas.get(pieza.idPiezaModelo) ?? null })),
      opciones,
      renglonesImporte(this.detalle().importes, opciones.departamentos, opciones.centrosCostos),
    );
  });
  protected readonly materialesPrecosto = computed(() => textoMaterialesPrecosto(this.precosto()));
  protected readonly importesPrecosto = computed(() => textoImportesPrecosto(this.precosto()));

  protected readonly opcionesDepartamento = computed(() => this.opciones().departamentos
    .filter((departamento) => departamento.activo && departamento.id !== undefined)
    .map((departamento) => ({ etiqueta: departamento.codigo + ' · ' + departamento.descripcion, valor: departamento.id! })));
  protected readonly opcionesCentroCosto = computed(() => this.opciones().centrosCostos
    .filter((centro) => centro.activo && centro.id !== undefined)
    .map((centro) => ({ etiqueta: centro.codigo + ' · ' + centro.descripcion, valor: centro.id! })));
  protected readonly filasImporte = computed(() => {
    const renglones = renglonesImporte(this.detalle().importes, this.opciones().departamentos, this.opciones().centrosCostos);
    return renglones.map((renglon, indice) => ({ ...renglon, indice, clave: claveImporte(renglon) }));
  });
  protected readonly erroresImporte = computed(() => erroresImportes(this.detalle().importes));
  protected readonly preciosPieza = computed(() => new Map<number, IRenglonPrecosto>(this.precosto().renglones.map((renglon) => [renglon.idPiezaModelo, renglon])));
  protected readonly totalPrecosto = computed(() => textoTotalPrecosto(this.precosto()));
  protected readonly avisosPrecosto = computed(() => avisosPrecosto(this.precosto()));
  protected readonly tiposCambioPrecosto = computed(() => textoTiposCambio(this.precosto()));

  protected textoPrecioPieza(idPiezaModelo: number): string {
    const renglon = this.preciosPieza().get(idPiezaModelo);
    if (!renglon || renglon.estado === 'sin-material') {
      return '';
    }
    if (renglon.estado === 'sin-precio') {
      return 'Material sin precio';
    }
    if (renglon.estado === 'sin-factor') {
      return 'Precio ' + textoPrecio(renglon) + ' · falta el factor de compra a consumo';
    }
    return 'Precio ' + textoPrecio(renglon) + ' · costo por par ' + textoCosto(renglon);
  }

  protected readonly pendientes = computed(() => this.detalle().piezas.filter((pieza) => !pieza.codigoMaterial).length);

  protected readonly filasTamanos = computed(() => {
    const opciones = this.opciones();
    return equivalenciasDe(this.detalle(), 'tamano').map((tamano) => {
      const idPiezaModelo = tamano.idPiezaModelo ?? 0;
      const codigo = this.detallePieza(idPiezaModelo)?.codigoMaterial ?? null;
      const material = opciones.materiales.find((item) => item.codigo === codigo);
      const corrida = opciones.corridas.find((item) => item.id === material?.idCorrida);
      return {
        idPiezaModelo,
        valores: tamano.valores,
        nombre: this.nombrePieza(idPiezaModelo),
        material: codigo,
        corrida: corrida?.codigo ?? null,
        tallasMaterial: tallasCorrida(corrida).map((talla) => ({ etiqueta: talla, valor: talla })),
      };
    });
  });

  protected readonly filasConsumo = computed(() => {
    const porcentajes = this.detalle().porcentajes;
    return this.detalle().piezas
      .filter((pieza) => pieza.llevaPorcentajePunto)
      .map((pieza) => {
        const piezaModelo = this.piezasModelo().find((item) => item.id === pieza.idPiezaModelo);
        const consumo = piezaModelo?.consumo ?? 0;
        return {
          nombre: this.nombrePieza(pieza.idPiezaModelo),
          consumo,
          tallas: this.tallas().map((_, indice) => consumoTalla(consumo, porcentajes[indice + 1])),
        };
      });
  });

  nombrePieza(idPiezaModelo: number): string {
    const piezaModelo = this.piezasModelo().find((item) => item.id === idPiezaModelo);
    const pieza = this.catalogoPiezas().get(piezaModelo?.idPieza ?? 0);
    return pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Pieza ' + idPiezaModelo;
  }

  protected seProcesa(talla: string): boolean {
    return this.tallasProcesadas().includes(talla);
  }

  protected etiquetaConcepto(idPieza: number): string {
    const pieza = this.catalogoPiezas().get(idPieza);
    return pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Concepto ' + idPieza;
  }

  protected detallePieza(idPiezaModelo: number): IDetallePiezaCombinacion | undefined {
    return this.detalle().piezas.find((pieza) => pieza.idPiezaModelo === idPiezaModelo);
  }

  protected asignadasEnGrupo(piezas: IPiezaModelo[]): number {
    return piezas.filter((pieza) => this.detallePieza(pieza.id)?.codigoMaterial).length;
  }

  protected materialGeneral(piezas: IPiezaModelo[]): string | null {
    return materialGeneral(piezas.map((pieza) => pieza.id), this.detalle());
  }

  protected variosMateriales(piezas: IPiezaModelo[]): boolean {
    return new Set(piezas.map((pieza) => this.detallePieza(pieza.id)?.codigoMaterial ?? null)).size > 1;
  }

  protected fijarMaterialGeneral(piezas: IPiezaModelo[], codigo: string | null): void {
    const ids = new Set(piezas.map((pieza) => pieza.id));
    this.detalle.update((detalle) => ({
      ...detalle,
      piezas: detalle.piezas.map((pieza) => (ids.has(pieza.idPiezaModelo) ? { ...pieza, codigoMaterial: codigo } : pieza)),
    }));
  }

  private avisoGrupo(departamento: IDepartamento | undefined, idUnidadMedida: number | null, permitidos: number): string | null {
    if (!departamento) {
      return 'Las piezas no tienen departamento: asígnalo en el catálogo de piezas.';
    }
    if (!departamento.centrosTrabajo.length) {
      return 'El departamento ' + departamento.descripcion + ' no tiene centros de trabajo; agrégalos en Catálogos › Departamentos.';
    }
    if (idUnidadMedida === null) {
      return 'Las piezas no tienen unidad: asígnala en el catálogo de piezas.';
    }
    return permitidos ? null : 'No hay materiales con esta unidad de consumo en los centros de trabajo del departamento.';
  }

  protected actualizarPieza(idPiezaModelo: number, cambios: Partial<IDetallePiezaCombinacion>): void {
    this.detalle.update((detalle) => ({
      ...detalle,
      piezas: detalle.piezas.map((pieza) => (pieza.idPiezaModelo === idPiezaModelo ? { ...pieza, ...cambios } : pieza)),
    }));
  }

  protected actualizarConcepto(idPieza: number, texto: string): void {
    this.detalle.update((detalle) => ({
      ...detalle,
      conceptos: detalle.conceptos.map((concepto) => (concepto.idPieza === idPieza ? { ...concepto, texto } : concepto)),
    }));
  }

  protected actualizarTamano(idPiezaModelo: number, punto: number, valor: string | null): void {
    this.detalle.update((detalle) => ({
      ...detalle,
      equivalencias: detalle.equivalencias.map((item) => (item.tipo === 'tamano' && item.idPiezaModelo === idPiezaModelo
        ? { ...item, valores: { ...item.valores, [punto]: valor } }
        : item)),
    }));
  }

  protected actualizarPorcentaje(punto: number, valor: number | null): void {
    const porcentaje = Math.min(PORCENTAJE_PUNTO_MAXIMO, Math.max(PORCENTAJE_PUNTO_MINIMO, Number(valor ?? 100)));
    this.detalle.update((detalle) => ({ ...detalle, porcentajes: { ...detalle.porcentajes, [punto]: porcentaje } }));
  }

  protected agregarImporte(): void {
    const idDepartamento = this.nuevoDepartamento();
    const idCentroCosto = this.nuevoCentro();
    const importe = Number(this.nuevoImporte());
    if (idDepartamento === null || idCentroCosto === null) {
      this.errorNuevoImporte.set('Elige el departamento y el centro de costos.');
      return;
    }
    if (!(importe > 0)) {
      this.errorNuevoImporte.set('El importe debe ser mayor a 0.');
      return;
    }
    const clave = claveImporte({ idDepartamento, idCentroCosto });
    if (this.detalle().importes.some((item) => claveImporte(item) === clave)) {
      this.errorNuevoImporte.set('Ese departamento ya tiene importe con ese centro de costos; cambia el importe en su renglón.');
      return;
    }
    this.detalle.update((detalle) => ({ ...detalle, importes: [...detalle.importes, { idDepartamento, idCentroCosto, importe: Math.round(importe * 100) / 100 }] }));
    this.nuevoCentro.set(null);
    this.nuevoImporte.set(null);
    this.errorNuevoImporte.set(null);
  }

  protected actualizarImporte(indice: number, valor: number | null): void {
    const importe = Math.round(Number(valor ?? 0) * 100) / 100;
    this.detalle.update((detalle) => ({ ...detalle, importes: detalle.importes.map((item, posicion) => (posicion === indice ? { ...item, importe } : item)) }));
  }

  protected quitarImporte(indice: number): void {
    this.detalle.update((detalle) => ({ ...detalle, importes: detalle.importes.filter((_, posicion) => posicion !== indice) }));
  }

  protected abrirCentral(): void {
    this.errorCentral.set(null);
    this.dialogoCentral.set(true);
  }

  protected aplicarCentral(): void {
    try {
      const porcentajes = aplicarPorcentajeCentral(this.tallas(), this.tallaBase(), Number(this.porcentajeCentral()), Number(this.intervaloCentral()));
      this.detalle.update((detalle) => ({ ...detalle, porcentajes }));
      this.dialogoCentral.set(false);
    } catch (error: unknown) {
      this.errorCentral.set(error instanceof Error ? error.message : 'No se pudo aplicar el porcentaje.');
    }
  }

  protected descartar(): void {
    this.detalle.set(this.normalizar(this.combinacion()?.detalle ?? null));
    this.avisoCopia.set(null);
  }

  protected abrirCopia(): void {
    this.idOrigenCopia.set(null);
    this.dialogoCopia.set(true);
  }

  protected aplicarCopia(): void {
    const origen = this.combinaciones().find((combinacion) => combinacion.id === this.idOrigenCopia());
    if (!origen) {
      return;
    }
    const { detalle, omitidas } = copiarDetalle(origen.detalle, this.piezasModelo());
    this.detalle.set(this.normalizar(detalle));
    const codigo = this.codigosConGuiones().get(origen.id) ?? origen.codigo;
    this.avisoCopia.set('Detalle copiado de ' + codigo + '. Revísalo y guarda para conservarlo'
      + (omitidas ? '; ' + omitidas + (omitidas === 1 ? ' pieza ya no está en el modelo y no se copió.' : ' piezas ya no están en el modelo y no se copiaron.') : '.'));
    this.dialogoCopia.set(false);
  }

  protected emitirGuardar(): void {
    const combinacion = this.combinacion();
    if (combinacion && !this.erroresImporte().length) {
      this.guardar.emit({ idCombinacion: combinacion.id, detalle: this.detalle() });
    }
  }

  private normalizar(detalle: IDetalleCombinacion | null): IDetalleCombinacion {
    const catalogo = this.catalogoPiezas();
    const piezas = this.piezasModelo();
    const previas = new Map((detalle?.piezas ?? []).map((pieza) => [pieza.idPiezaModelo, pieza]));
    const textos = new Map((detalle?.conceptos ?? []).map((concepto) => [concepto.idPieza, concepto.texto]));
    const tamanos = new Map((detalle?.equivalencias ?? []).filter((item) => item.tipo === 'tamano').map((tamano) => [tamano.idPiezaModelo, tamano.valores]));
    const puntos = this.tallas().length;
    return {
      piezas: piezas
        .filter((pieza) => catalogo.get(pieza.idPieza)?.tipo !== 'concepto')
        .map((pieza) => previas.get(pieza.id) ?? {
          idPiezaModelo: pieza.id,
          codigoMaterial: null,
          toleranciaCosto: 0,
          toleranciaCompra: 0,
          toleranciaProgramacion: 0,
          modificable: false,
          llevaPorcentajePunto: catalogo.get(pieza.idPieza)?.llevaPorcentajePunto ?? false,
        }),
      conceptos: piezas
        .filter((pieza) => catalogo.get(pieza.idPieza)?.tipo === 'concepto')
        .map((pieza) => ({ idPieza: pieza.idPieza, texto: textos.get(pieza.idPieza) ?? '' })),
      equivalencias: [
        ...piezas
          .filter((pieza) => pieza.desglose)
          .map((pieza): IEquivalenciaCombinacion => ({
            tipo: 'tamano',
            idPiezaModelo: pieza.id,
            idSistemaCorrida: null,
            valores: Object.fromEntries(Array.from({ length: puntos }, (_, indice) => [indice + 1, tamanos.get(pieza.id)?.[indice + 1] ?? null])),
          })),
        ...(detalle ? equivalenciasDe(detalle, 'equivalencia') : []),
      ],
      importes: detalle?.importes ?? [],
      porcentajes: porcentajesBase(puntos, detalle?.porcentajes),
    };
  }
}

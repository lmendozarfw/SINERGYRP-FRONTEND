import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TabsModule } from 'primeng/tabs';
import { EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { DEFINICIONES_CATALOGO } from '../../constantes/ingenieria-producto.constantes';
import { IDefinicionCatalogo } from '../../modelos/catalogo.interface';
import { CatalogoDepartamentosComponente } from '../../componentes/catalogos/catalogo-departamentos/catalogo-departamentos.componente';
import { CatalogoCorridasComponente } from '../../componentes/catalogos/catalogo-corridas/catalogo-corridas.componente';
import { CatalogoHormasMoldesComponente } from '../../componentes/catalogos/catalogo-hormas-moldes/catalogo-hormas-moldes.componente';
import { CatalogoMaterialesComponente } from '../../componentes/catalogos/catalogo-materiales/catalogo-materiales.componente';
import { CatalogoParametrosCombinacionComponente } from '../../componentes/catalogos/catalogo-parametros-combinacion/catalogo-parametros-combinacion.componente';
import { CatalogoPiezasComponente } from '../../componentes/catalogos/catalogo-piezas/catalogo-piezas.componente';
import { CatalogoSimpleComponente } from '../../componentes/catalogos/catalogo-simple/catalogo-simple.componente';

interface IPestanaCatalogo {
  valor: string;
  titulo: string;
  descripcion: string;
  definicion?: IDefinicionCatalogo;
}

const PESTANAS: IPestanaCatalogo[] = [
  { valor: 'corridas', titulo: 'Corridas', descripcion: 'Corridas de modelo y de material: tallas generadas con inicial, final e intervalo y editables talla por talla (hasta 30 puntos), talla base y equivalencias libres.' },
  { valor: 'hormas', titulo: 'Hormas', descripcion: 'Hormas de los modelos: corrida, género, tipo, familia, capacidad en pares por día y existencia por talla.' },
  { valor: 'moldes', titulo: 'Moldes', descripcion: 'Moldes de suela o inyección con su corrida y existencia por talla.' },
  { valor: 'piezas', titulo: 'Piezas', descripcion: 'Piezas y conceptos que forman los modelos, con su unidad, departamento, consumo y opciones.' },
  { valor: 'departamentos', titulo: 'Departamentos de producción', descripcion: 'Departamentos que procesan las piezas: unidad de negocio, utilidad, subdepartamentos, exclusiones del avance y centros de trabajo que definen qué materiales se permiten.' },
  { valor: 'materiales', titulo: 'Materiales', descripcion: 'Consulta de los materiales de Almacén: familia, unidad de compra y de consumo con su factor, control por corrida, centros de trabajo y proveedores.' },
  { valor: 'parametros-combinacion', titulo: 'Parámetros de combinación', descripcion: 'Qué conceptos forman el código de combinación y si llevan un valor fijo.' },
  ...DEFINICIONES_CATALOGO.map((definicion) => ({ valor: definicion.clave, titulo: definicion.titulo, descripcion: definicion.descripcion, definicion })),
];

@Component({
  selector: 'app-catalogos-ingenieria-pagina',
  templateUrl: './catalogos.pagina.html',
  imports: [
    TabsModule,
    EncabezadoPaginaComponente,
    CatalogoCorridasComponente,
    CatalogoDepartamentosComponente,
    CatalogoHormasMoldesComponente,
    CatalogoMaterialesComponente,
    CatalogoParametrosCombinacionComponente,
    CatalogoPiezasComponente,
    CatalogoSimpleComponente,
  ],
})
export class CatalogosPagina {
  private readonly breadcrumb = inject(BreadcrumbServicio);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly pestanas = PESTANAS;
  protected readonly pestanaActiva = signal(this.pestanaInicial());
  protected readonly actual = computed(() => PESTANAS.find((pestana) => pestana.valor === this.pestanaActiva()) ?? PESTANAS[0]);

  constructor() {
    this.breadcrumb.configurar([
      { llave: 'ingenieria-producto', etiqueta: 'Ingeniería de producto', deshabilitado: true },
      { llave: 'catalogos', etiqueta: 'Catálogos', deshabilitado: true },
    ]);
  }

  protected cambiarPestana(valor: string | number | undefined): void {
    this.pestanaActiva.set(valor === undefined ? PESTANAS[0].valor : String(valor));
  }

  private pestanaInicial(): string {
    const solicitada = this.ruta.snapshot.queryParamMap.get('catalogo');
    return PESTANAS.some((pestana) => pestana.valor === solicitada) ? solicitada! : PESTANAS[0].valor;
  }
}

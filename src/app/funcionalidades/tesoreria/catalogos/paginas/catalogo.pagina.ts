import { Component, computed, inject, OnDestroy, signal } from "@angular/core";
import { EncabezadoPaginaComponente } from "@compartido/componentes";
import { BreadcrumbServicio } from "@compartido/componentes/breadcrumb/breadcrumb.servicio";
import { TabsModule } from 'primeng/tabs';
import { CatalogoMonedasComponente } from "../componentes/catalogo-monedas/catalogo-monedas.componente";
import { CatalogoMetodosPagoComponente } from "../componentes/catalogo-metodos-pago/catalogo-metodos-pago.componente";
import { CatalogoFormasPagoComponente } from "../componentes/catalogo-formas-pago/catalogo-formas-pago.componente";
import { CatalogoPaisesComponente } from "../componentes/catalogo-paises/catalogo-paises.componente";
import { CatalogoEstadosComponente } from "../componentes/catalogo-estados/catalogo-estados.componente";
import { CatalogoMunicipiosComponente } from "../componentes/catalogo-municipios/catalogo-municipios.componente";
import { CatalogoRegimenesFiscalesComponente } from "../componentes/catalogo-regimenes-fiscales/catalogo-regimenes-fiscales.componente";
import { CatalogoProductosServiciosComponente } from "../componentes/catalogo-productos-servicios/catalogo-productos-servicios.componente";
import { CatalogoUsosCfdiComponente } from "../componentes/catalogo-usos-cfdi/catalogo-usos-cfdi.componente";
import { CatalogoTipoIvaComponente } from "../componentes/catalogo-tipo-iva/catalogo-tipo-iva.componente";
import { CatalogoTipoCambioComponente } from "../componentes/catalogo-tipo-cambio/catalogo-tipo-cambio.componente";
import { IPestanaComponente } from "@compartido/interfaces/pestana-componente.interface";
import { MonedaStore } from "../stores/moneda.store";
import { MetodoPagoSatStore } from "../stores/metodo-pago-sat.store";
import { FormaPagoSatStore } from "../stores/forma-pago-sat.store";
import { PaisStore } from "../stores/pais.store";
import { EstadoStore } from "../stores/estado.store";
import { MunicipioStore } from "../stores/municipio.store";
import { RegimenFiscalSatStore } from "../stores/regimen-fiscal-sat.store";
import { ProductoServicioSatStore } from "../stores/producto-servicio-sat.store";
import { UsoCfdiSatStore } from "../stores/uso-cfdi-sat.store";
import { TipoIvaStore } from "../stores/tipo-iva.store";
import { TipoCambioStore } from "../stores/tipo-cambio.store";

@Component({
    selector: 'app-catalogo-pagina',
    templateUrl: './catalogo.pagina.html',
    imports: [
        EncabezadoPaginaComponente,
        TabsModule,
        CatalogoMonedasComponente,
        CatalogoMetodosPagoComponente,
        CatalogoFormasPagoComponente,
        CatalogoPaisesComponente,
        CatalogoEstadosComponente,
        CatalogoMunicipiosComponente,
        CatalogoRegimenesFiscalesComponente,
        CatalogoProductosServiciosComponente,
        CatalogoUsosCfdiComponente,
        CatalogoTipoIvaComponente,
        CatalogoTipoCambioComponente
    ]
})
export class CatalogoPagina implements OnDestroy {
    private readonly breadcrumbServicio = inject(BreadcrumbServicio);

    private readonly monedaStore = inject(MonedaStore);
    private readonly metodoPagoSatStore = inject(MetodoPagoSatStore);
    private readonly formaPagoSatStore = inject(FormaPagoSatStore);
    private readonly paisStore = inject(PaisStore);
    private readonly estadoStore = inject(EstadoStore);
    private readonly municipioStore = inject(MunicipioStore);
    private readonly regimenFiscalSatStore = inject(RegimenFiscalSatStore);
    private readonly productoServicioSatStore = inject(ProductoServicioSatStore);
    private readonly usoCfdiSatStore = inject(UsoCfdiSatStore);
    private readonly tipoIvaStore = inject(TipoIvaStore);
    private readonly tipoCambioStore = inject(TipoCambioStore);

    readonly catalogos: IPestanaComponente[] = [
        { valor: '0', titulo: 'Monedas', descripcion: 'Administra las divisas disponibles para operaciones de tesorería, su número de decimales y su vigencia.' },
        { valor: '1', titulo: 'Métodos de pago', descripcion: 'Configura los medios con los que se realizan cobros y pagos: transferencia, tarjeta, efectivo y otros.' },
        { valor: '2', titulo: 'Formas de pago', descripcion: 'Define las condiciones comerciales de cobro y pago, como contado, crédito o parcialidades.' },
        { valor: '3', titulo: 'Países', descripcion: 'Mantén el catálogo de países utilizado en direcciones, proveedores y datos fiscales.' },
        { valor: '4', titulo: 'Estados', descripcion: 'Administra los estados o entidades federativas relacionados a cada país.' },
        { valor: '5', titulo: 'Municipios', descripcion: 'Gestiona los municipios o alcaldías disponibles para cada estado.' },
        { valor: '6', titulo: 'Regímenes fiscales del SAT', descripcion: 'Consulta y mantén los regímenes fiscales utilizados en la facturación electrónica.' },
        { valor: '7', titulo: 'Productos y servicios del SAT', descripcion: 'Administra los códigos de productos y servicios utilizados en la facturación electrónica.' },
        { valor: '8', titulo: 'Usos de CFDI del SAT', descripcion: 'Administra los usos de CFDI permitidos en la facturación electrónica.' },
        { valor: '9', titulo: 'Tipos de IVA', descripcion: 'Configura las tasas de IVA disponibles y su vigencia para la facturación y la tesorería.' },
        { valor: '10', titulo: 'Tipos de cambio', descripcion: 'Administra los tipos de cambio entre monedas y su fecha de vigencia.' },
    ];

    readonly pestanaActiva = signal('0');
    readonly catalogoActual = computed(() => this.catalogos.find(catalogo => catalogo.valor === this.pestanaActiva()) ?? this.catalogos[0]);

    constructor() {
        this.breadcrumbServicio.configurar([
            {
                etiqueta: 'Tesoreria',
                llave: 'tesoreria',
            },
            {
                etiqueta: 'Catálogos',
                llave: 'catalogos',
                deshabilitado: true
            }
        ]);
    }

    ngOnDestroy(): void {
        this.monedaStore.reiniciar();
        this.metodoPagoSatStore.reiniciar();
        this.formaPagoSatStore.reiniciar();
        this.paisStore.reiniciar();
        this.estadoStore.reiniciar();
        this.municipioStore.reiniciar();
        this.regimenFiscalSatStore.reiniciar();
        this.productoServicioSatStore.reiniciar();
        this.usoCfdiSatStore.reiniciar();
        this.tipoIvaStore.reiniciar();
        this.tipoCambioStore.reiniciar();
    }

    cambiarPestana(valor: string | number | undefined): void {
        this.pestanaActiva.set(valor === undefined ? '0' : String(valor));
    }
}

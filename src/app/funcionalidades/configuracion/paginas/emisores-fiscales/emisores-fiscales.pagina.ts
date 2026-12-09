import { Component, inject } from "@angular/core";
import { EncabezadoPaginaComponente } from "@compartido/componentes";
import { BreadcrumbServicio } from "@compartido/componentes/breadcrumb/breadcrumb.servicio";
import { CatalogoEmisoresFiscalesComponente } from "@funcionalidades/configuracion/componentes/catalogo-emisores-fiscales/catalogo-emisores-fiscales.componente";

@Component({
    selector: 'app-emisores-fiscales-pagina',
    templateUrl: './emisores-fiscales.pagina.html',
    imports: [
    EncabezadoPaginaComponente,
    CatalogoEmisoresFiscalesComponente
]
})
export class EmisoresFiscalesPagina {
    private readonly breadcrumbServicio = inject(BreadcrumbServicio);

    constructor() {
        this.breadcrumbServicio.configurar([
            {
                etiqueta: 'Configuración',
                llave: 'configuracion',
                ruta: '/app/configuracion'
            },
            {
                etiqueta: 'Emisores fiscales',
                llave: 'emisores-fiscales',
                deshabilitado: true
            }
        ]);
    }
}

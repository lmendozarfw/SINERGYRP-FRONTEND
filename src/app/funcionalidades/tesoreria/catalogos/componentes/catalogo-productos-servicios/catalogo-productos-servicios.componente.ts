import { DatePipe } from "@angular/common";
import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { Paginator, PaginatorState } from "primeng/paginator";
import { Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { ProductoServicioSatStore } from "../../stores/producto-servicio-sat.store";

@Component({
    selector: 'app-catalogo-productos-servicios',
    templateUrl: './catalogo-productos-servicios.componente.html',
    imports: [
        CatalogoVacioComponente,
        DatePipe,
        Paginator,
        Table,
        Tag
    ]
})
export class CatalogoProductosServiciosComponente implements OnInit, OnDestroy {
    protected readonly store = inject(ProductoServicioSatStore);

    async ngOnInit(): Promise<void> {
        await this.store.listar();
    }

    ngOnDestroy(): void {
        this.store.reiniciar();
    }

    async cambiarPagina(evento: PaginatorState): Promise<void> {
        await this.store.listar((evento.page ?? 0) + 1, evento.rows);
    }
}

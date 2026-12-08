import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { Paginator, PaginatorState } from "primeng/paginator";
import { Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { UsoCfdiSatStore } from "../../stores/uso-cfdi-sat.store";

@Component({
    selector: 'app-catalogo-usos-cfdi',
    templateUrl: './catalogo-usos-cfdi.componente.html',
    imports: [
        CatalogoVacioComponente,
        Paginator,
        Table,
        Tag
    ]
})
export class CatalogoUsosCfdiComponente implements OnInit, OnDestroy {
    protected readonly store = inject(UsoCfdiSatStore);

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

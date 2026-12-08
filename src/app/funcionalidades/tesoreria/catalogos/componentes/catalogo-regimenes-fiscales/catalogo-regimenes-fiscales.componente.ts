import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { Paginator, PaginatorState } from "primeng/paginator";
import { Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { RegimenFiscalSatStore } from "../../stores/regimen-fiscal-sat.store";

@Component({
    selector: 'app-catalogo-regimenes-fiscales',
    templateUrl: './catalogo-regimenes-fiscales.componente.html',
    imports: [
        CatalogoVacioComponente,
        Paginator,
        Table,
        Tag
    ]
})
export class CatalogoRegimenesFiscalesComponente implements OnInit, OnDestroy {
    protected readonly store = inject(RegimenFiscalSatStore);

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

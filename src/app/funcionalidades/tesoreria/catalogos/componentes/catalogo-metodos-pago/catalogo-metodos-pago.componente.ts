import { Component, OnDestroy, OnInit, inject } from "@angular/core";
import { Paginator, PaginatorState } from "primeng/paginator";
import { Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente"
import { MetodoPagoSatStore } from "../../stores/metodo-pago-sat.store";

@Component({
    selector: 'app-catalogo-metodos-pago',
    templateUrl: './catalogo-metodos-pago.componente.html',
    imports: [
        CatalogoVacioComponente,
        Table,
        Tag,
        Paginator
    ]
})
export class CatalogoMetodosPagoComponente implements OnInit, OnDestroy {
    protected readonly store = inject(MetodoPagoSatStore);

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

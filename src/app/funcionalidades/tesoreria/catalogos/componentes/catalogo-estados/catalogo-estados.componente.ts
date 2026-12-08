import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { FieldTree, form, minLength, pattern, required, FormField } from "@angular/forms/signals";
import { Table, EditableColumn, CellEditor } from "primeng/table";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { IEstado, IEstadoRegistro, ESTADO_VACIO } from "../../modelos/estado.interface";
import { EstadoStore } from "../../stores/estado.store";
import { PaisStore } from "../../stores/pais.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IPaisSelector } from "../../modelos/pais.interface";

@Component({
    selector: 'app-catalogo-estados',
    imports: [
        CatalogoVacioComponente,
        Table,
        MensajeAyudaErrorComponente,
        EditableColumn,
        CellEditor,
        FormField,
        Paginator,
        PIcon,
        ButtonDirective,
        InputText,
        Select
    ],
    templateUrl: './catalogo-estados.componente.html'
})
export class CatalogoEstadosComponente extends CatalogoCrudComponente<IEstado, IEstadoRegistro> implements OnInit {
    protected readonly nombreSingular = 'Estado';
    protected readonly nombrePlural = 'estados';
    protected readonly valorVacio = ESTADO_VACIO;
    protected readonly articulo = 'el';

    protected readonly estadoStore = inject(EstadoStore);
    protected readonly paisStore = inject(PaisStore);
    protected override readonly formulario: FieldTree<IEstado> = this.construirFormulario();

    readonly paisesPorId = computed(() => {
        const paises = this.paisStore.paisesSelector() ?? [];

        return new Map(
            paises.map(pais => [pais.id, pais.nombre])
        );
    });

    override async ngOnInit(): Promise<void> {
        await this.paisStore.obtenerParaSelector();
        await super.ngOnInit();
    }

    protected obtenerItems(): IEstadoRegistro[] {
        return this.estadoStore.estados() ?? [];
    }

    protected obtenerError(): string | null {
        return this.estadoStore.error();
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.estadoStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.estadoStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.estadoStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<void> {
        await this.estadoStore.crear(datos as any);
    }

    protected async actualizar(id: number, datos: unknown): Promise<void> {
        await this.estadoStore.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<void> {
        await this.estadoStore.eliminar(id);
    }

    protected construirFormulario(estado?: IEstado): FieldTree<IEstado> {
        const modelo = signal<IEstado>({ ...ESTADO_VACIO, ...estado });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código de estado es obligatorio.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Usa de 2 a 5 letras.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            required(campo.idPais, { message: 'El id de país es obligatorio.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IEstado>): IEstado {
        const idPais = formulario.idPais().value();
        return {
            idPais: typeof idPais === 'number' ? idPais : (idPais == null ? null : Number(idPais)),
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim()
        };
    }

    protected valoresCrear(valores: IEstado) {
        return { idPais: valores.idPais, codigo: valores.codigo, nombre: valores.nombre };
    }

    protected valoresActualizar(valores: IEstado) {
        return { idPais: valores.idPais, codigo: valores.codigo, nombre: valores.nombre };
    }

    obtenerNombrePais(idPais: number | null): string {
        if (idPais === null) return 'Sin país';
        return this.paisesPorId().get(idPais) ?? 'Sin país';
    }
}

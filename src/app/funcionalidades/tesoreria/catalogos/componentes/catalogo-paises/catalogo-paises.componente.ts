import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IPais, PAIS_VACIO } from "../../modelos/pais.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { PaisStore } from "../../stores/pais.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";

@Component({
    selector: 'app-catalogo-paises',
    imports: [
        ButtonDirective,
        CellEditor,
        EditableColumn,
        FormField,
        InputText,
        Paginator,
        PIcon,
        Table,
        MensajeAyudaErrorComponente,
        CatalogoVacioComponente
    ],
    templateUrl: './catalogo-paises.componente.html'
})
export class CatalogoPaisesComponente extends CatalogoCrudComponente<IPais, IPais> {
    protected readonly nombreSingular = 'País';
    protected readonly nombrePlural = 'países';
    protected readonly valorVacio = PAIS_VACIO;
    protected readonly articulo = 'el';

    protected readonly paisStore = inject(PaisStore);
    protected override readonly formulario: FieldTree<IPais> = this.construirFormulario();

    protected obtenerItems(): IPais[] {
        return this.paisStore.paises() ?? [];
    }

    protected obtenerError(): string | null {
        return this.paisStore.error();
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.paisStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.paisStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.paisStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<void> {
        await this.paisStore.crear(datos as any);
    }

    protected async actualizar(id: number, datos: unknown): Promise<void> {
        await this.paisStore.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<void> {
        await this.paisStore.eliminar(id);
    }

    protected construirFormulario(pais?: IPais): FieldTree<IPais> {
        const modelo = signal<IPais>({ ...PAIS_VACIO, ...pais });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 letras.' });
            maxLength(campo.codigo, 5, { message: 'Usa máximo 5 letras.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Solo letras, de 2 a 5 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IPais>): IPais {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
        };
    }

    protected valoresCrear(valores: IPais) {
        return { codigo: valores.codigo, nombre: valores.nombre };
    }

    protected valoresActualizar(valores: IPais) {
        return { codigo: valores.codigo, nombre: valores.nombre };
    }
}

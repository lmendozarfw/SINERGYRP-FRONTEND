import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "@funcionalidades/tesoreria/catalogos/componentes/catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IActualizarUnidadNegocio, ICrearUnidadNegocio, IUnidadNegocio, IUnidadNegocioRegistro, UNIDAD_NEGOCIO_VACIA } from "../../modelos/unidad-negocio.interface";
import { UnidadNegocioStore } from "../../stores/unidad-negocio.store";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { Paginator } from "primeng/paginator";

@Component({
    selector: 'app-catalogo-unidades-negocio',
    templateUrl: './catalogo-unidades-negocio.componente.html',
    imports: [
    ButtonDirective,
    CatalogoVacioComponente,
    CellEditor,
    EditableColumn,
    FormField,
    InputText,
    MensajeAyudaErrorComponente,
    PIcon,
    Select,
    Table,
    Tag,
    Paginator
]
})
export class CatalogoUnidadesNegocioComponente extends CatalogoCrudComponente<IUnidadNegocio, IUnidadNegocioRegistro> {
    protected readonly nombreSingular = 'Unidad de negocio';
    protected readonly nombrePlural = 'unidades de negocio';
    protected readonly valorVacio = { ...UNIDAD_NEGOCIO_VACIA };
    protected readonly articulo = 'la';

    readonly estadosUnidad = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected readonly store = inject(UnidadNegocioStore);
    protected override readonly formulario: FieldTree<IUnidadNegocio> = this.construirFormulario();

    protected obtenerItems(): IUnidadNegocioRegistro[] {
        return this.store.unidadesNegocio() ?? [];
    }

    protected override obtenerPaginacion(): IDatosPaginacion | null {
        return this.store.paginacion();
    }
    protected override reiniciarStore(): void {
        this.store.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.store.listar(pagina, registros);
    }

    protected async crear(datos: ICrearUnidadNegocio): Promise<boolean> {
        return this.store.crear(datos as any);
    }

    protected async actualizar(id: number, datos: IActualizarUnidadNegocio): Promise<boolean> {
        return this.store.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.store.eliminar(id);
    }

    protected construirFormulario(valor?: IUnidadNegocio): FieldTree<IUnidadNegocio> {
        const base: IUnidadNegocio = {
            ...UNIDAD_NEGOCIO_VACIA,
            ...valor
        };
        const modelo = signal<IUnidadNegocio>(base);
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Escribe al menos 2 caracteres.' });
            maxLength(campo.codigo, 30, { message: 'Usa máximo 30 caracteres.' });
            pattern(campo.codigo, /^[A-Za-z0-9_-]+$/, { message: 'Solo letras, números, guiones o guiones bajos.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            maxLength(campo.nombre, 150, { message: 'Usa máximo 150 caracteres.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IUnidadNegocio>): IUnidadNegocio {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: IUnidadNegocio) {
        return {
            codigo: valores.codigo,
            nombre: valores.nombre,
        };
    }

    protected valoresActualizar(valores: IUnidadNegocio) {
        return {
            codigo: valores.codigo,
            nombre: valores.nombre,
            activo: valores.activo
        };
    }
}

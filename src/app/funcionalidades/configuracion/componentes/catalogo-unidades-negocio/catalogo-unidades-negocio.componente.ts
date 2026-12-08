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
import { IUnidadNegocio, IUnidadNegocioRegistro, UNIDAD_NEGOCIO_VACIA } from "../../modelos/unidad-negocio.interface";
import { UnidadNegocioStore } from "../../stores/unidad-negocio.store";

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
        Tag
    ]
})
export class CatalogoUnidadesNegocioComponente extends CatalogoCrudComponente<IUnidadNegocioRegistro> {
    protected readonly nombreSingular = 'Unidad de negocio';
    protected readonly nombrePlural = 'unidades de negocio';
    protected readonly valorVacio = { ...UNIDAD_NEGOCIO_VACIA } as IUnidadNegocioRegistro;
    protected readonly articulo = 'la';

    readonly estadosUnidad = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected readonly store = inject(UnidadNegocioStore);
    protected override readonly formulario: FieldTree<IUnidadNegocioRegistro> = this.construirFormulario();

    protected obtenerItems(): IUnidadNegocioRegistro[] {
        return this.store.unidades() ?? [];
    }

    protected obtenerError(): string | null {
        return this.store.error();
    }

    protected async listar(): Promise<void> {
        await this.store.listar();
    }

    protected async crear(datos: unknown): Promise<void> {
        await this.store.crear(datos as any);
    }

    protected async actualizar(id: number, datos: unknown): Promise<void> {
        await this.store.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<void> {
        await this.store.eliminar(id);
    }

    protected construirFormulario(valor?: IUnidadNegocioRegistro): FieldTree<IUnidadNegocioRegistro> {
        const base: IUnidadNegocioRegistro = {
            id: 0,
            idOrganizacion: 0,
            ...UNIDAD_NEGOCIO_VACIA,
            ...valor
        };
        const modelo = signal<IUnidadNegocioRegistro>(base);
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

    protected obtenerValores(formulario: FieldTree<IUnidadNegocioRegistro>): IUnidadNegocioRegistro {
        return {
            id: Number((formulario as any).id?.().value?.() ?? 0),
            idOrganizacion: Number((formulario as any).idOrganizacion?.().value?.() ?? 0),
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: IUnidadNegocioRegistro) {
        return {
            codigo: valores.codigo,
            nombre: valores.nombre,
        };
    }

    protected valoresActualizar(valores: IUnidadNegocioRegistro) {
        return {
            codigo: valores.codigo,
            nombre: valores.nombre,
            activo: valores.activo
        };
    }
}

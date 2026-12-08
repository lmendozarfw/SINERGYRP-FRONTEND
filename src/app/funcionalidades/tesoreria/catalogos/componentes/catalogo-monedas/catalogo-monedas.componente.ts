import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, max, maxLength, min, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputNumber } from "primeng/inputnumber";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { IMoneda, MONEDA_VACIA } from "../../modelos/moneda.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { MonedaStore } from "../../stores/moneda.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";

@Component({
    selector: 'app-catalogo-monedas',
    templateUrl: './catalogo-monedas.componente.html',
    imports: [
        ButtonDirective,
        CatalogoVacioComponente,
        CellEditor,
        EditableColumn,
        FormField,
        InputNumber,
        InputText,
        MensajeAyudaErrorComponente,
        Paginator,
        PIcon,
        Select,
        Table,
        Tag
    ]
})
export class CatalogoMonedasComponente extends CatalogoCrudComponente<IMoneda, IMoneda> {
    protected readonly nombreSingular = 'Moneda';
    protected readonly nombrePlural = 'monedas';
    protected readonly valorVacio = MONEDA_VACIA;
    protected readonly articulo = 'la';

    protected readonly monedaStore = inject(MonedaStore);
    protected override readonly formulario: FieldTree<IMoneda> = this.construirFormulario();

    readonly estadosMoneda = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected obtenerItems(): IMoneda[] {
        return this.monedaStore.monedas() ?? [];
    }

    protected obtenerError(): string | null {
        return this.monedaStore.error();
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.monedaStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.monedaStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.monedaStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<void> {
        await this.monedaStore.crear(datos as any);
    }

    protected async actualizar(id: number, datos: unknown): Promise<void> {
        await this.monedaStore.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<void> {
        await this.monedaStore.eliminar(id);
    }

    protected construirFormulario(moneda?: IMoneda): FieldTree<IMoneda> {
        const modelo = signal<IMoneda>({ ...MONEDA_VACIA, ...moneda });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 letras.' });
            maxLength(campo.codigo, 5, { message: 'Usa máximo 5 letras.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Solo letras, de 2 a 5 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            required(campo.decimales, { message: 'Indica el número de decimales.' });
            min(campo.decimales, 0, { message: 'El mínimo es 0.' });
            max(campo.decimales, 6, { message: 'El máximo es 6.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IMoneda>): IMoneda {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            decimales: Number(formulario.decimales().value() ?? 0),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: IMoneda) {
        return { codigo: valores.codigo, nombre: valores.nombre, decimales: valores.decimales ?? 0 };
    }

    protected valoresActualizar(valores: IMoneda) {
        return { codigo: valores.codigo, nombre: valores.nombre, decimales: valores.decimales ?? 0, activo: valores.activo };
    }
}

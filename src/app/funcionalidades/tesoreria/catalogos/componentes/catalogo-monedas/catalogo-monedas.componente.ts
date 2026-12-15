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
import { IActualizarMoneda, ICrearMoneda, IMoneda, IMonedaRegistro, MONEDA_VACIA } from "../../modelos/moneda.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { MonedaStore } from "../../stores/moneda.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { NormalizacionServicio } from "@compartido/servicios";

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
export class CatalogoMonedasComponente extends CatalogoCrudComponente<IMonedaRegistro, IMoneda, ICrearMoneda, IActualizarMoneda> {
    protected readonly nombreSingular = 'Moneda';
    protected readonly nombrePlural = 'monedas';
    protected readonly valorVacio = MONEDA_VACIA;
    protected readonly articulo = 'la';

    protected readonly monedaStore = inject(MonedaStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected override readonly formulario: FieldTree<IMonedaRegistro> = this.construirFormulario();

    readonly estadosMoneda = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected obtenerItems(): IMoneda[] {
        return this.monedaStore.monedas() ?? [];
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

    protected async crear(datos: ICrearMoneda): Promise<boolean> {
        return this.monedaStore.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarMoneda): Promise<boolean> {
        return this.monedaStore.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.monedaStore.eliminar(id);
    }

    protected construirFormulario(moneda?: IMonedaRegistro): FieldTree<IMonedaRegistro> {
        const modelo = signal<IMonedaRegistro>(this.aRegistro(moneda));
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

    protected obtenerValores(formulario: FieldTree<IMonedaRegistro>): IMonedaRegistro {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            decimales: this.normalizacion.aNumero(formulario.decimales().value()),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: IMonedaRegistro): ICrearMoneda {
        return { codigo: valores.codigo, nombre: valores.nombre, decimales: valores.decimales ?? 0 };
    }

    protected valoresActualizar(valores: IMonedaRegistro): IActualizarMoneda {
        return { codigo: valores.codigo, nombre: valores.nombre, decimales: valores.decimales ?? 0, activo: valores.activo };
    }

    protected override crearFila(id: number, valor: IMoneda): { id: number; formulario: FieldTree<IMonedaRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is IMoneda & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(moneda?: IMoneda | IMonedaRegistro): IMonedaRegistro {
        if (!moneda) return { ...MONEDA_VACIA };
        return {
            codigo: moneda.codigo ?? '',
            nombre: moneda.nombre ?? '',
            decimales: moneda.decimales ?? null,
            activo: moneda.activo ?? true,
        };
    }
}

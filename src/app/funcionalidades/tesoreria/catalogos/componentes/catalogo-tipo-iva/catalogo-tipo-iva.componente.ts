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
import { IActualizarTipoIva, ICrearTipoIva, ITipoIva, TIPO_IVA_VACIO } from "../../modelos/tipo-iva.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { TipoIvaStore } from "../../stores/tipo-iva.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";

@Component({
    selector: 'app-catalogo-tipo-iva',
    templateUrl: './catalogo-tipo-iva.componente.html',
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
export class CatalogoTipoIvaComponente extends CatalogoCrudComponente<ITipoIva, ITipoIva> {
    protected readonly nombreSingular = 'Tipo de IVA';
    protected readonly nombrePlural = 'tipos de IVA';
    protected readonly valorVacio = TIPO_IVA_VACIO;
    protected readonly articulo = 'el';

    protected readonly tipoIvaStore = inject(TipoIvaStore);
    protected override readonly formulario: FieldTree<ITipoIva> = this.construirFormulario();

    readonly estadosTipoIva = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected obtenerItems(): ITipoIva[] {
        return this.tipoIvaStore.tiposIva() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.tipoIvaStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.tipoIvaStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.tipoIvaStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<boolean> {
        return this.tipoIvaStore.crear(datos as ICrearTipoIva);
    }

    protected async actualizar(id: number, datos: unknown): Promise<boolean> {
        return this.tipoIvaStore.actualizar(id, datos as IActualizarTipoIva);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.tipoIvaStore.eliminar(id);
    }

    protected construirFormulario(tipoIva?: ITipoIva): FieldTree<ITipoIva> {
        const modelo = signal<ITipoIva>({ ...TIPO_IVA_VACIO, ...tipoIva });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 caracteres.' });
            maxLength(campo.codigo, 20, { message: 'Usa máximo 20 caracteres.' });
            pattern(campo.codigo, /^[A-Za-z0-9_-]{2,20}$/, {
                message: 'Solo letras, números, guiones o guiones bajos.'
            });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            maxLength(campo.nombre, 100, { message: 'Usa máximo 100 caracteres.' });
            required(campo.tasa, { message: 'Indica la tasa del IVA.' });
            min(campo.tasa, 0, { message: 'El mínimo es 0.' });
            max(campo.tasa, 100, { message: 'El máximo es 100.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<ITipoIva>): ITipoIva {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            tasa: Number(formulario.tasa().value() ?? 0),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: ITipoIva): ICrearTipoIva {
        return { codigo: valores.codigo, nombre: valores.nombre, tasa: valores.tasa ?? 0 };
    }

    protected valoresActualizar(valores: ITipoIva): IActualizarTipoIva {
        return {
            codigo: valores.codigo,
            nombre: valores.nombre,
            tasa: valores.tasa ?? 0,
            activo: valores.activo
        };
    }
}

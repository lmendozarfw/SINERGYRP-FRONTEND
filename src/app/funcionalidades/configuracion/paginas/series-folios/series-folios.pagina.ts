import { Component, computed, inject, signal } from "@angular/core";
import { FieldTree, FormField, form, max, maxLength, min, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputNumber } from "primeng/inputnumber";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import {
    IActualizarSerieFolio,
    ICrearSerieFolio,
    ISerieFolio,
    ISerieFolioRegistro,
    SERIE_FOLIO_VACIO
} from "@funcionalidades/tesoreria/cxc/modelos/serie-folio-documento.interface";
import { CatalogoVacioComponente } from "@funcionalidades/tesoreria/catalogos/componentes/catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente, EncabezadoPaginaComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { TIPOS_DOCUMENTO_SERIE_FOLIO } from "@funcionalidades/tesoreria/cxc/enums";
import { SerieFolioStore } from "@funcionalidades/configuracion/stores/serie-folio.store";
import { UnidadNegocioStore } from "@funcionalidades/configuracion/stores/unidad-negocio.store";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { InputHacerMayusculas } from "@compartido/directivas";

@Component({
    selector: 'app-series-folios-pagina',
    templateUrl: './series-folios.pagina.html',
    imports: [
    ButtonDirective,
    CatalogoVacioComponente,
    CellEditor,
    EditableColumn,
    FormField,
    InputNumber,
    InputText,
    MensajeAyudaErrorComponente,
    PIcon,
    Paginator,
    Select,
    Table,
    Tag,
    EncabezadoPaginaComponente,
    InputHacerMayusculas
]
})
export class SeriesFoliosPagina extends CatalogoCrudComponente<ISerieFolio, ISerieFolioRegistro> {
    protected override readonly nombreSingular = 'Serie';
    protected override readonly nombrePlural = 'series';
    protected override readonly valorVacio = { ...SERIE_FOLIO_VACIO };
    protected override readonly articulo = 'la';

    readonly estatus = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    readonly tiposDocumento = TIPOS_DOCUMENTO_SERIE_FOLIO.map((tipo) => ({ label: tipo.etiqueta, value: tipo.valor }));
    protected readonly store = inject(SerieFolioStore);
    protected readonly unidadNegocioStore = inject(UnidadNegocioStore);
    protected readonly unidadesNegocioOpciones = computed(() =>
        (this.unidadNegocioStore.unidadesNegocioSelector() ?? []).map((unidad) => ({ label: unidad.nombre, value: unidad.id }))
    );
    protected readonly seriesFolios = computed(() => this.store.series() ?? []);
    protected override formulario: FieldTree<ISerieFolio> = this.construirFormulario();

    override async ngOnInit(): Promise<void> {
        await Promise.all([super.ngOnInit(), this.unidadNegocioStore.obtenerParaSelector()]);
    }

    obtenerNombreUnidadNegocio(idUnidadNegocio: number | null): string {
        return this.unidadesNegocioOpciones().find((opcion) => opcion.value === idUnidadNegocio)?.label ?? 'Sin unidad';
    }

    obtenerNombreTipoDocumento(tipoDocumento: unknown): string {
        return this.tiposDocumento.find((opcion) => opcion.value === tipoDocumento)?.label ?? 'Sin tipo';
    }

    protected override construirFormulario(serieFolio?: ISerieFolio): FieldTree<ISerieFolio> {
        const base: ISerieFolio = {
            ...SERIE_FOLIO_VACIO,
            ...serieFolio
        };
        const modelo = signal<ISerieFolio>(base);
        return form(modelo, (campo) => {
            required(campo.idUnidadNegocio, { message: 'La unidad de negocio es obligatoria.' });
            required(campo.tipoDocumento, { message: 'El tipo de documento es obligatorio.' });
            maxLength(campo.serie, 25, { message: 'Usa máximo 25 caracteres.' });
            required(campo.siguienteFolio, { message: 'El siguiente folio es obligatorio.' });
            min(campo.siguienteFolio, 1, { message: 'El folio debe ser mayor a 0.' });
            max(campo.siguienteFolio, 999999999999, { message: 'El folio es demasiado grande.' });
        }, { injector: this.injector });
    }

    protected override obtenerItems(): ISerieFolioRegistro[] {
        return this.store.series() ?? [];
    }
    protected override async listar(pagina?: number, registros?: number): Promise<void> {
        await this.store.listar(pagina, registros);
    }
    protected override async crear(datos: ICrearSerieFolio): Promise<boolean> {
        return await this.store.crear(datos);
    }
    protected override async actualizar(id: number, datos: IActualizarSerieFolio): Promise<boolean> {
        return await this.store.actualizar(id, datos);
    }
    protected override async eliminar(id: number): Promise<boolean> {
        return await this.store.eliminar(id);
    }
    protected override obtenerValores(formulario: FieldTree<ISerieFolio>): ISerieFolio {
        return {
            idUnidadNegocio: Number(formulario.idUnidadNegocio().value()),
            serie: String(formulario.serie().value() ?? '').trim().toUpperCase(),
            tipoDocumento: formulario.tipoDocumento().value(),
            siguienteFolio: Number(formulario.siguienteFolio().value()),
            activo: formulario.activo().value() === true
        };
    }
    protected override valoresCrear(valores: ISerieFolio): ICrearSerieFolio {
        return {
            idUnidadNegocio: Number(valores.idUnidadNegocio),
            serie: valores.serie,
            siguienteFolio: Number(valores.siguienteFolio),
            tipoDocumento: valores.tipoDocumento!
        };
    }
    protected override valoresActualizar(valores: ISerieFolio): IActualizarSerieFolio {
        return {
            idUnidadNegocio: Number(valores.idUnidadNegocio),
            serie: valores.serie,
            siguienteFolio: Number(valores.siguienteFolio),
            tipoDocumento: valores.tipoDocumento!
        };
    }
    protected override obtenerPaginacion(): IDatosPaginacion | null {
        return this.store.paginacion();
    }
    protected override reiniciarStore(): void {
        this.store.reiniciar();
        this.unidadNegocioStore.reiniciar();
    }
}

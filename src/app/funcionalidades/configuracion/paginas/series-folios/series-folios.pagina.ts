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
import { NormalizacionServicio } from "@compartido/servicios";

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
export class SeriesFoliosPagina extends CatalogoCrudComponente<ISerieFolioRegistro, ISerieFolio, ICrearSerieFolio, IActualizarSerieFolio> {
    protected override readonly nombreSingular = 'Serie';
    protected override readonly nombrePlural = 'series';
    protected override readonly valorVacio = SERIE_FOLIO_VACIO;
    protected override readonly articulo = 'la';

    readonly estatus = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    readonly tiposDocumento = TIPOS_DOCUMENTO_SERIE_FOLIO.map((tipo) => ({ label: tipo.etiqueta, value: tipo.valor }));
    protected readonly store = inject(SerieFolioStore);
    protected readonly unidadNegocioStore = inject(UnidadNegocioStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected readonly unidadesNegocioOpciones = computed(() =>
        (this.unidadNegocioStore.unidadesNegocioSelector() ?? []).map((unidad) => ({ label: unidad.nombre, value: unidad.id }))
    );
    protected readonly seriesFolios = computed(() => this.store.series() ?? []);
    protected override formulario: FieldTree<ISerieFolioRegistro> = this.construirFormulario();

    override async ngOnInit(): Promise<void> {
        await Promise.all([super.ngOnInit(), this.unidadNegocioStore.obtenerParaSelector()]);
    }

    obtenerNombreUnidadNegocio(idUnidadNegocio: number | null): string {
        return this.unidadesNegocioOpciones().find((opcion) => opcion.value === idUnidadNegocio)?.label ?? 'Sin unidad';
    }

    obtenerNombreTipoDocumento(tipoDocumento: unknown): string {
        return this.tiposDocumento.find((opcion) => opcion.value === tipoDocumento)?.label ?? 'Sin tipo';
    }

    protected override construirFormulario(serieFolio?: ISerieFolioRegistro): FieldTree<ISerieFolioRegistro> {
        const modelo = signal<ISerieFolioRegistro>(this.aRegistro(serieFolio));
        return form(modelo, (campo) => {
            required(campo.idUnidadNegocio, { message: 'La unidad de negocio es obligatoria.' });
            required(campo.tipoDocumento, { message: 'El tipo de documento es obligatorio.' });
            maxLength(campo.serie, 25, { message: 'Usa máximo 25 caracteres.' });
            required(campo.siguienteFolio, { message: 'El siguiente folio es obligatorio.' });
            min(campo.siguienteFolio, 1, { message: 'El folio debe ser mayor a 0.' });
            max(campo.siguienteFolio, 999999999999, { message: 'El folio es demasiado grande.' });
        }, { injector: this.injector });
    }

    protected override obtenerItems(): ISerieFolio[] {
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
    protected override obtenerValores(formulario: FieldTree<ISerieFolioRegistro>): ISerieFolioRegistro {
        return {
            idUnidadNegocio: this.normalizacion.aNumero(formulario.idUnidadNegocio().value()),
            serie: String(formulario.serie().value() ?? '').trim().toUpperCase(),
            tipoDocumento: formulario.tipoDocumento().value(),
            siguienteFolio: this.normalizacion.aNumero(formulario.siguienteFolio().value()),
            activo: formulario.activo().value() === true
        };
    }
    protected override valoresCrear(valores: ISerieFolioRegistro): ICrearSerieFolio {
        return this.aPayload(valores);
    }
    protected override valoresActualizar(valores: ISerieFolioRegistro): IActualizarSerieFolio {
        return this.aPayload(valores);
    }
    protected override obtenerPaginacion(): IDatosPaginacion | null {
        return this.store.paginacion();
    }
    protected override reiniciarStore(): void {
        this.store.reiniciar();
        this.unidadNegocioStore.reiniciar();
    }

    protected override crearFila(id: number, valor: ISerieFolio): { id: number; formulario: FieldTree<ISerieFolioRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is ISerieFolio & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(valor?: ISerieFolio | ISerieFolioRegistro): ISerieFolioRegistro {
        if (!valor) return { ...SERIE_FOLIO_VACIO };
        return {
            idUnidadNegocio: valor.idUnidadNegocio ?? null,
            tipoDocumento: valor.tipoDocumento ?? null,
            serie: valor.serie ?? '',
            siguienteFolio: valor.siguienteFolio ?? null,
            activo: valor.activo ?? true,
        };
    }

    private aPayload(valores: ISerieFolioRegistro): ICrearSerieFolio {
        return {
            idUnidadNegocio: valores.idUnidadNegocio!,
            tipoDocumento: valores.tipoDocumento!,
            serie: valores.serie,
            siguienteFolio: valores.siguienteFolio!,
        };
    }
}

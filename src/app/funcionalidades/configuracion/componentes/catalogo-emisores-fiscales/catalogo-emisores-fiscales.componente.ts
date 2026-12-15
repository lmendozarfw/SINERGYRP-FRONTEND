import { Component, inject, OnInit, signal } from "@angular/core";
import { FieldTree, form, FormField, required, pattern } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "@funcionalidades/tesoreria/catalogos/componentes/catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { EMISOR_FISCAL_VACIO, IActualizarEmisorFiscal, ICrearEmisorFiscal, IEmisorFiscal, IEmisorFiscalRegistro } from "@funcionalidades/configuracion/modelos/emisor-fiscal.interface";
import { EmisorFiscalStore } from "@funcionalidades/configuracion/stores/emisor-fiscal.store";
import { EXPRESION_REGULAR_RFC } from "@compartido/constantes/expresion-regular-rfc";
import { UnidadNegocioStore } from "@funcionalidades/configuracion/stores/unidad-negocio.store";
import { InputHacerMayusculas } from "@compartido/directivas";

@Component({
    selector: 'app-catalogo-emisores-fiscales',
    templateUrl: './catalogo-emisores-fiscales.componente.html',
    imports: [
    ButtonDirective,
    CatalogoVacioComponente,
    CellEditor,
    EditableColumn,
    FormField,
    InputText,
    MensajeAyudaErrorComponente,
    Paginator,
    PIcon,
    Select,
    Table,
    Tag,
    InputHacerMayusculas
]
})
export class CatalogoEmisoresFiscalesComponente extends CatalogoCrudComponente<IEmisorFiscalRegistro, IEmisorFiscal, ICrearEmisorFiscal, IActualizarEmisorFiscal> implements OnInit {
    protected readonly unidadNegocioStore = inject(UnidadNegocioStore);
    protected readonly store = inject(EmisorFiscalStore);

    protected readonly nombreSingular = 'Emisor fiscal';
    protected readonly nombrePlural = 'emisores fiscales';
    protected readonly valorVacio = EMISOR_FISCAL_VACIO;
    protected readonly articulo = 'el';

    readonly estadosEmisor = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];
    readonly regimenesFiscales = [
        { label: '601 - General de Ley Personas Morales', value: 1 },
        { label: '612 - Personas Físicas con Actividades Empresariales', value: 2 },
        { label: '616 - Sin obligaciones fiscales', value: 3 }
    ];

    protected override readonly formulario: FieldTree<IEmisorFiscalRegistro> = this.construirFormulario();

    override async ngOnInit(): Promise<void> {
        await this.unidadNegocioStore.obtenerParaSelector();
        await super.ngOnInit();
    }

    protected obtenerItems(): IEmisorFiscal[] {
        return this.store.emisores() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.store.paginacion();
    }

    protected reiniciarStore(): void {
        this.store.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.store.listar(pagina, registros);
    }

    protected async crear(datos: ICrearEmisorFiscal): Promise<boolean> {
        return this.store.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarEmisorFiscal): Promise<boolean> {
        return this.store.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.store.eliminar(id);
    }

    protected construirFormulario(valor?: IEmisorFiscalRegistro): FieldTree<IEmisorFiscalRegistro> {
        const modelo = signal<IEmisorFiscalRegistro>(this.aRegistro(valor));
        return form(modelo, (campo) => {
            required(campo.idUnidadNegocio, { message: 'La unidad de negocio es obligatoria.' });
            required(campo.idRegimenFiscal, { message: 'El régimen fiscal es obligatorio.' });
            required(campo.rfc, { message: 'El RFC es obligatorio.' });
            pattern(campo.rfc, EXPRESION_REGULAR_RFC, { message: 'Debe ser un RFC válido.' });
            required(campo.razonSocial, { message: 'La razón social es obligatoria.' });
            required(campo.codigoPostalExpedicion, { message: 'El código postal es obligatorio.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IEmisorFiscalRegistro>): IEmisorFiscalRegistro {
        return {
            idUnidadNegocio: formulario.idUnidadNegocio().value() ?? null,
            idRegimenFiscal: formulario.idRegimenFiscal().value() ?? null,
            rfc: String(formulario.rfc().value() ?? '').trim().toUpperCase(),
            razonSocial: String(formulario.razonSocial().value() ?? '').trim(),
            codigoPostalExpedicion: String(formulario.codigoPostalExpedicion().value() ?? '').trim(),
            activo: formulario.activo().value() === true
        };
    }

    protected valoresCrear(valores: IEmisorFiscalRegistro): ICrearEmisorFiscal {
        return this.aPayload(valores);
    }

    protected valoresActualizar(valores: IEmisorFiscalRegistro): IActualizarEmisorFiscal {
        return this.aPayload(valores);
    }

    protected override crearFila(id: number, valor: IEmisorFiscal): { id: number; formulario: FieldTree<IEmisorFiscalRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is IEmisorFiscal & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(valor?: IEmisorFiscal | IEmisorFiscalRegistro): IEmisorFiscalRegistro {
        if (!valor) return { ...EMISOR_FISCAL_VACIO };
        return {
            idUnidadNegocio: valor.idUnidadNegocio ?? null,
            idRegimenFiscal: valor.idRegimenFiscal ?? null,
            rfc: valor.rfc ?? '',
            razonSocial: valor.razonSocial ?? '',
            codigoPostalExpedicion: valor.codigoPostalExpedicion ?? '',
            activo: valor.activo ?? true,
        };
    }

    private aPayload(valores: IEmisorFiscalRegistro): ICrearEmisorFiscal {
        return {
            idUnidadNegocio: valores.idUnidadNegocio,
            idRegimenFiscal: valores.idRegimenFiscal,
            rfc: valores.rfc,
            razonSocial: valores.razonSocial,
            codigoPostalExpedicion: valores.codigoPostalExpedicion,
            activo: valores.activo
        };
    }

    obtenerNombreUnidadNegocio(idUnidadNegocio: number | null): string {
        if (idUnidadNegocio == null) return 'Sin unidad';
        const unidad = (this.unidadNegocioStore.unidadesNegocioSelector() ?? []).find((item) => item.id === idUnidadNegocio);
        return unidad?.nombre ?? 'Sin unidad';
    }

    obtenerNombreRegimenFiscal(idRegimenFiscal: number | null): string {
        return this.regimenesFiscales.find((opcion) => opcion.value === idRegimenFiscal)?.label ?? 'Sin régimen';
    }
}

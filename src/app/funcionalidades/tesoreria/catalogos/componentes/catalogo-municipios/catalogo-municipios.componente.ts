import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IMunicipio, IMunicipioRegistro, MUNICIPIO_VACIO } from "../../modelos/municipio.interface";
import { MunicipioStore } from "../../stores/municipio.store";
import { EstadoStore } from "../../stores/estado.store";

@Component({
    selector: 'app-catalogo-municipios',
    templateUrl: './catalogo-municipios.componente.html',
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
        Table
    ]
})
export class CatalogoMunicipiosComponente extends CatalogoCrudComponente<IMunicipio, IMunicipioRegistro> implements OnInit {
    protected readonly nombreSingular = 'Municipio';
    protected readonly nombrePlural = 'municipios';
    protected readonly valorVacio = MUNICIPIO_VACIO;
    protected readonly articulo = 'el';

    protected readonly municipioStore = inject(MunicipioStore);
    protected readonly estadoStore = inject(EstadoStore);
    protected override readonly formulario: FieldTree<IMunicipio> = this.construirFormulario();

    estadosPorId = computed(() => {
        const estados = this.estadoStore.estadosSelector();
        return new Map(
            estados.map(estado => [estado.id, estado.nombre])
        );
    });

    override async ngOnInit(): Promise<void> {
        await super.ngOnInit();
    }

    protected obtenerItems(): IMunicipioRegistro[] {
        return this.municipioStore.municipios() ?? [];
    }

    protected obtenerError(): string | null {
        return this.municipioStore.error();
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.municipioStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.municipioStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.estadoStore.obtenerParaSelector();
        await this.municipioStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<void> {
        await this.municipioStore.crear(datos as any);
    }

    protected async actualizar(id: number, datos: unknown): Promise<void> {
        await this.municipioStore.actualizar(id, datos as any);
    }

    protected async eliminar(id: number): Promise<void> {
        await this.municipioStore.eliminar(id);
    }

    protected construirFormulario(municipio?: IMunicipio): FieldTree<IMunicipio> {
        const modelo = signal<IMunicipio>({ ...MUNICIPIO_VACIO, ...municipio });
        return form(modelo, (campo) => {
            required(campo.idEstado, { message: 'Selecciona un estado.' });
            required(campo.codigo, { message: 'El código de municipio es obligatorio.' });
            maxLength(campo.codigo, 3, { message: 'Usa máximo 3 dígitos.' });
            pattern(campo.codigo, /^\d{1,3}$/, { message: 'Usa de 1 a 3 dígitos, por ejemplo 001.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IMunicipio>): IMunicipio {
        const idEstado = formulario.idEstado().value();
        return {
            idEstado: typeof idEstado === 'number' ? idEstado : (idEstado == null ? null : Number(idEstado)),
            codigo: String(formulario.codigo().value() ?? '').trim(),
            nombre: String(formulario.nombre().value() ?? '').trim()
        };
    }

    protected valoresCrear(valores: IMunicipio) {
        return { idEstado: valores.idEstado, codigo: valores.codigo, nombre: valores.nombre };
    }

    protected valoresActualizar(valores: IMunicipio) {
        return { idEstado: valores.idEstado, codigo: valores.codigo, nombre: valores.nombre };
    }

    obtenerNombreEstado(idEstado: number | null): string {
        if (idEstado === null) return 'Sin estado';
        return this.estadosPorId().get(idEstado) ?? 'Sin estado';
    }
}

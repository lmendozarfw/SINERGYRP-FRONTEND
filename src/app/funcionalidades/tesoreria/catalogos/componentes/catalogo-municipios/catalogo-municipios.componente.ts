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
import { IActualizarMunicipio, ICrearMunicipio, IMunicipio, IMunicipioRegistro, MUNICIPIO_VACIO } from "../../modelos/municipio.interface";
import { MunicipioStore } from "../../stores/municipio.store";
import { EstadoStore } from "../../stores/estado.store";
import { NormalizacionServicio } from "@compartido/servicios";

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
export class CatalogoMunicipiosComponente extends CatalogoCrudComponente<IMunicipioRegistro, IMunicipio, ICrearMunicipio, IActualizarMunicipio> implements OnInit {
    protected readonly nombreSingular = 'Municipio';
    protected readonly nombrePlural = 'municipios';
    protected readonly valorVacio = MUNICIPIO_VACIO;
    protected readonly articulo = 'el';

    protected readonly municipioStore = inject(MunicipioStore);
    protected readonly estadoStore = inject(EstadoStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected override readonly formulario: FieldTree<IMunicipioRegistro> = this.construirFormulario();

    readonly estadosPorId = computed(() => {
        const estados = this.estadoStore.estadosSelector();
        return new Map(estados.map(estado => [estado.id, estado.nombre]));
    });

    override async ngOnInit(): Promise<void> {
        await super.ngOnInit();
    }

    protected obtenerItems(): IMunicipio[] {
        return this.municipioStore.municipios() ?? [];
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

    protected async crear(datos: ICrearMunicipio): Promise<boolean> {
        return this.municipioStore.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarMunicipio): Promise<boolean> {
        return this.municipioStore.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.municipioStore.eliminar(id);
    }

    protected construirFormulario(municipio?: IMunicipioRegistro): FieldTree<IMunicipioRegistro> {
        const modelo = signal<IMunicipioRegistro>(this.aRegistro(municipio));
        return form(modelo, (campo) => {
            required(campo.idEstado, { message: 'Selecciona un estado.' });
            required(campo.codigo, { message: 'El código de municipio es obligatorio.' });
            maxLength(campo.codigo, 3, { message: 'Usa máximo 3 dígitos.' });
            pattern(campo.codigo, /^\d{1,3}$/, { message: 'Usa de 1 a 3 dígitos, por ejemplo 001.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IMunicipioRegistro>): IMunicipioRegistro {
        return {
            idEstado: this.normalizacion.aNumero(formulario.idEstado().value()),
            codigo: String(formulario.codigo().value() ?? '').trim(),
            nombre: String(formulario.nombre().value() ?? '').trim()
        };
    }

    protected valoresCrear(valores: IMunicipioRegistro): ICrearMunicipio {
        return this.aPayload(valores);
    }

    protected valoresActualizar(valores: IMunicipioRegistro): IActualizarMunicipio {
        return this.aPayload(valores);
    }

    protected override crearFila(id: number, valor: IMunicipio): { id: number; formulario: FieldTree<IMunicipioRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is IMunicipio & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(municipio?: IMunicipio | IMunicipioRegistro): IMunicipioRegistro {
        if (!municipio) return { ...MUNICIPIO_VACIO };
        return {
            idEstado: municipio.idEstado ?? null,
            codigo: municipio.codigo ?? '',
            nombre: municipio.nombre ?? '',
        };
    }

    private aPayload(valores: IMunicipioRegistro): ICrearMunicipio {
        return { idEstado: valores.idEstado!, codigo: valores.codigo, nombre: valores.nombre };
    }

    obtenerNombreEstado(idEstado: number | null): string {
        if (idEstado == null) return 'Sin estado';
        return this.estadosPorId().get(idEstado) ?? 'Sin estado';
    }
}

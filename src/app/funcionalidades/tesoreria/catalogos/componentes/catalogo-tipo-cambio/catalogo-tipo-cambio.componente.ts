import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, min, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { DatePicker } from "primeng/datepicker";
import { InputNumber } from "primeng/inputnumber";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IFilaCatalogo } from "@compartido/componentes/catalogo/catalogo-fila.interface";
import { TipoCambioStore } from "../../stores/tipo-cambio.store";
import { MonedaStore } from "../../stores/moneda.store";
import { NormalizacionServicio } from "@compartido/servicios";
import { IActualizarTipoCambio, ICrearTipoCambio, ITipoCambio, ITipoCambioRegistro, TIPO_CAMBIO_VACIO } from "../../modelos/tipo-cambio.interface";

@Component({
    selector: 'app-catalogo-tipo-cambio',
    templateUrl: './catalogo-tipo-cambio.componente.html',
    imports: [
        ButtonDirective,
        CatalogoVacioComponente,
        CellEditor,
        DatePicker,
        EditableColumn,
        FormField,
        InputNumber,
        MensajeAyudaErrorComponente,
        Paginator,
        PIcon,
        Select,
        Table
    ]
})
export class CatalogoTipoCambioComponente extends CatalogoCrudComponente<ITipoCambioRegistro, ITipoCambio, ICrearTipoCambio, IActualizarTipoCambio> {
    protected readonly nombreSingular = 'Tipo de cambio';
    protected readonly nombrePlural = 'tipos de cambio';
    protected readonly valorVacio = TIPO_CAMBIO_VACIO;
    protected readonly articulo = 'el';

    protected readonly tipoCambioStore = inject(TipoCambioStore);
    protected readonly monedaStore = inject(MonedaStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected override readonly formulario: FieldTree<ITipoCambioRegistro> = this.construirFormulario();

    override async ngOnInit(): Promise<void> {
        await this.monedaStore.obtenerParaSelector();
        await super.ngOnInit();
    }

    protected obtenerItems(): ITipoCambio[] {
        return this.tipoCambioStore.tiposCambio() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.tipoCambioStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.tipoCambioStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.tipoCambioStore.listar(pagina, registros);
    }

    protected async crear(datos: ICrearTipoCambio): Promise<boolean> {
        return this.tipoCambioStore.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarTipoCambio): Promise<boolean> {
        return this.tipoCambioStore.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.tipoCambioStore.eliminar(id);
    }

    protected construirFormulario(tipoCambio?: ITipoCambioRegistro): FieldTree<ITipoCambioRegistro> {
        const modelo = signal<ITipoCambioRegistro>({
            ...TIPO_CAMBIO_VACIO,
            ...tipoCambio,
            fecha: this.normalizacion.normalizarFecha(tipoCambio?.fecha ?? null),
        });
        return form(modelo, (campo) => {
            required(campo.idMonedaOrigen, { message: 'La moneda origen es obligatoria.' });
            required(campo.idMonedaDestino, { message: 'La moneda destino es obligatoria.' });
            required(campo.fecha, { message: 'La fecha es obligatoria.' });
            required(campo.tipoCambio, { message: 'El tipo de cambio es obligatorio.' });
            min(campo.tipoCambio, 0.000001, { message: 'El valor debe ser mayor a 0.' });
        }, { injector: this.injector });
    }

    protected override crearFila(id: number, valor: ITipoCambio): IFilaCatalogo<ITipoCambioRegistro> {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is ITipoCambio & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    protected obtenerValores(formulario: FieldTree<ITipoCambioRegistro>): ITipoCambioRegistro {
        const idMonedaOrigen = this.normalizacion.aNumero(formulario.idMonedaOrigen().value());
        const idMonedaDestino = this.normalizacion.aNumero(formulario.idMonedaDestino().value());
        return {
            idMonedaOrigen,
            idMonedaDestino,
            monedaOrigen: this.obtenerNombreMoneda(idMonedaOrigen),
            monedaDestino: this.obtenerNombreMoneda(idMonedaDestino),
            fecha: this.normalizacion.normalizarFecha(formulario.fecha().value() as Date | string | null),
            tipoCambio: this.normalizacion.aNumero(formulario.tipoCambio().value()),
            fuente: formulario.fuente().value()
        };
    }

    protected valoresCrear(valores: ITipoCambioRegistro): ICrearTipoCambio {
        return this.aPayload(valores);
    }

    protected valoresActualizar(valores: ITipoCambioRegistro): IActualizarTipoCambio {
        return this.aPayload(valores);
    }

    private aRegistro(tipoCambio?: ITipoCambio): ITipoCambioRegistro {
        if (!tipoCambio) return { ...TIPO_CAMBIO_VACIO };
        return {
            idMonedaOrigen: tipoCambio.idMonedaOrigen,
            idMonedaDestino: tipoCambio.idMonedaDestino,
            monedaOrigen: tipoCambio.monedaOrigen ?? '',
            monedaDestino: tipoCambio.monedaDestino ?? '',
            fecha: this.normalizacion.normalizarFecha(tipoCambio.fecha),
            tipoCambio: tipoCambio.tipoCambio,
            fuente: tipoCambio.fuente
        };
    }

    private aPayload(valores: ITipoCambioRegistro): ICrearTipoCambio {
        return {
            idMonedaOrigen: valores.idMonedaOrigen!,
            idMonedaDestino: valores.idMonedaDestino!,
            fecha: this.normalizacion.aFechaIso(valores.fecha)!,
            tipoCambio: valores.tipoCambio!,
        };
    }

    obtenerNombreMoneda(idMoneda: number | null): string {
        if (idMoneda == null) return '';
        const moneda = (this.monedaStore.monedasSelector() ?? []).find((item) => item.id === idMoneda);
        return moneda ? `${moneda.nombre}` : '';
    }

    alCambiarMonedaOrigen(formulario: FieldTree<ITipoCambioRegistro>, idMoneda: number | null): void {
        formulario.monedaOrigen().value.set(this.obtenerNombreMoneda(this.normalizacion.aNumero(idMoneda)));
    }

    alCambiarMonedaDestino(formulario: FieldTree<ITipoCambioRegistro>, idMoneda: number | null): void {
        formulario.monedaDestino().value.set(this.obtenerNombreMoneda(this.normalizacion.aNumero(idMoneda)));
    }

    formatearFecha(valor: Date | string | null): string {
        const fecha = this.normalizacion.normalizarFecha(valor);
        if (!fecha) return '—';
        return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(fecha);
    }
}

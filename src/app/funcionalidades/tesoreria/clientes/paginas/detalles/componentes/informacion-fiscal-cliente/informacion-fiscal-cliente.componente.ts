import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { FieldTree, FormField, form } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { EtiquetaFormularioComponente } from "@compartido/componentes";
import { IOpcionSelector } from "@compartido/interfaces/selector.interface";
import { RegimenFiscalSatStore } from "@funcionalidades/tesoreria/catalogos/stores/regimen-fiscal-sat.store";
import { TipoIvaStore } from "@funcionalidades/tesoreria/catalogos/stores/tipo-iva.store";
import { UsoCfdiSatStore } from "@funcionalidades/tesoreria/catalogos/stores/uso-cfdi-sat.store";

interface IInformacionFiscalClienteForm {
    idRegimenFiscal: string;
    cuentaContable: string;
    idTipoIva: string;
    idUsoCfdiPredeterminado: string;
}

const INFORMACION_FISCAL_VACIO: IInformacionFiscalClienteForm = {
    idRegimenFiscal: '',
    cuentaContable: '',
    idTipoIva: '',
    idUsoCfdiPredeterminado: ''
};

@Component({
    selector: 'app-informacion-fiscal-cliente',
    templateUrl: './informacion-fiscal-cliente.componente.html',
    imports: [ButtonDirective, EtiquetaFormularioComponente, FormField, InputText, Select]
})
export class InformacionFiscalClienteComponente implements OnInit {
    protected readonly regimenfiscalStore = inject(RegimenFiscalSatStore);
    protected readonly tiposIvaStore = inject(TipoIvaStore);
    protected readonly usoCfdiStore = inject(UsoCfdiSatStore);

    protected readonly formulario: FieldTree<IInformacionFiscalClienteForm> = this.crearFormulario();
    readonly tieneInformacionPendiente = computed(() => this.formulario().dirty());

    ngOnInit(): void {
        this.regimenfiscalStore.obtenerParaSelector();
        this.tiposIvaStore.obtenerParaSelector();
        this.usoCfdiStore.obtenerParaSelector();
    }

    guardar(): void {
        this.formulario().reset({
            idRegimenFiscal: String(this.formulario.idRegimenFiscal().value() ?? ''),
            cuentaContable: String(this.formulario.cuentaContable().value() ?? '').trim(),
            idTipoIva: String(this.formulario.idTipoIva().value() ?? ''),
            idUsoCfdiPredeterminado: String(this.formulario.idUsoCfdiPredeterminado().value() ?? '')
        });
    }

    private crearFormulario(): FieldTree<IInformacionFiscalClienteForm> {
        const modelo = signal<IInformacionFiscalClienteForm>({ ...INFORMACION_FISCAL_VACIO });
        return form(modelo, () => {});
    }
}

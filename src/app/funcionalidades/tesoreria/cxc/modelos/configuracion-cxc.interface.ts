export interface IConfiguracionCxc {
    id: number | null;
    configurada: boolean;
    diasCreditoPredeterminado: number | null;
    limiteCreditoPredeterminado: number | null;
    monedaId: number | null;
    formaPagoSatId: number | null;
    metodoPagoSatId: number | null;
    usoCfdiSatId: number | null;
    cuentaContableClientes: string;
    cuentaContableIngresos: string;
    cuentaContableBancos: string;
    generaCuentaPorCobrarAlFacturar: boolean;
    notaCreditoDisminuyeSaldo: boolean;
    notaCargoIncrementaSaldo: boolean;
    cobroExigeDocumento: boolean;
    cobroGeneraComplemento: boolean;
    diaPrimerCorte: number;
    diaSegundoCorte: number;
}

export interface IGuardarConfiguracionCxc extends Omit<IConfiguracionCxc, 'id' | 'configurada' | 'cuentaContableClientes' | 'cuentaContableIngresos' | 'cuentaContableBancos'> {
    cuentaContableClientes: string | null;
    cuentaContableIngresos: string | null;
    cuentaContableBancos: string | null;
}

export const CONFIGURACION_CXC_VACIA: IConfiguracionCxc = {
    id: null,
    configurada: false,
    diasCreditoPredeterminado: null,
    limiteCreditoPredeterminado: null,
    monedaId: null,
    formaPagoSatId: null,
    metodoPagoSatId: null,
    usoCfdiSatId: null,
    cuentaContableClientes: '',
    cuentaContableIngresos: '',
    cuentaContableBancos: '',
    generaCuentaPorCobrarAlFacturar: true,
    notaCreditoDisminuyeSaldo: true,
    notaCargoIncrementaSaldo: true,
    cobroExigeDocumento: true,
    cobroGeneraComplemento: true,
    diaPrimerCorte: 15,
    diaSegundoCorte: 30
};

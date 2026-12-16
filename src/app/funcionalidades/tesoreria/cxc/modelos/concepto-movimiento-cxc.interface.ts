export type TipoConceptoCxc = 'FacturaVenta' | 'NotaCargoCliente' | 'NotaCargoProveedor' | 'NotaCredito' | 'Cobro';
export type NaturalezaConceptoCxc = 'Cargo' | 'Abono';

export interface IConceptoMovimientoCxc {
    id: number;
    codigo: string;
    nombre: string;
    descripcion: string | null;
    tipo: TipoConceptoCxc;
    naturaleza: NaturalezaConceptoCxc;
    afectaSaldoCliente: boolean;
    afectaSaldoProveedor: boolean;
    generaComplementoPago: boolean;
    requiereDocumentoOrigen: boolean;
    cuentaContable: string | null;
    activo: boolean;
}

export interface IConceptoMovimientoCxcFormulario {
    codigo: string;
    nombre: string;
    descripcion: string;
    tipo: TipoConceptoCxc | '';
    naturaleza: NaturalezaConceptoCxc | '';
    afectaSaldoCliente: boolean;
    afectaSaldoProveedor: boolean;
    generaComplementoPago: boolean;
    requiereDocumentoOrigen: boolean;
    cuentaContable: string;
    activo: boolean;
}

export const CONCEPTO_MOVIMIENTO_CXC_FORMULARIO_VACIO: IConceptoMovimientoCxcFormulario = {
    codigo: '',
    nombre: '',
    descripcion: '',
    tipo: '',
    naturaleza: '',
    afectaSaldoCliente: true,
    afectaSaldoProveedor: false,
    generaComplementoPago: false,
    requiereDocumentoOrigen: false,
    cuentaContable: '',
    activo: true
};

export interface IGuardarConceptoMovimientoCxc {
    codigo: string;
    nombre: string;
    descripcion: string | null;
    tipo: TipoConceptoCxc;
    naturaleza: NaturalezaConceptoCxc;
    afectaSaldoCliente: boolean;
    afectaSaldoProveedor: boolean;
    generaComplementoPago: boolean;
    requiereDocumentoOrigen: boolean;
    cuentaContable: string | null;
    activo: boolean;
}

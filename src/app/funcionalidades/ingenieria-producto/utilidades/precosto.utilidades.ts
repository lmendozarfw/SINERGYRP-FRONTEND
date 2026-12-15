import { MONEDA_PRECOSTO } from '../constantes/ingenieria-producto.constantes';
import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';
import { IRegistroBasico } from '../modelos/catalogo.interface';
import { IImporteCombinacion } from '../modelos/combinacion.interface';
import { IPiezaPrecosto, IPrecostoCombinacion, IRenglonImportePrecosto, IRenglonPrecosto } from '../modelos/precosto.interface';
import { proveedorVigente } from './proveedores.utilidades';

const DECIMALES_PRECIO = { minimumFractionDigits: 2, maximumFractionDigits: 4 };
const DECIMALES_COSTO = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export function precioPieza(pieza: IPiezaPrecosto, materiales: Map<string, IMaterial>): IRenglonPrecosto {
  const vacio: IRenglonPrecosto = { idPiezaModelo: pieza.idPiezaModelo, estado: 'sin-material', proveedor: null, precio: null, moneda: null, unidadCompra: null, costo: null };
  if (!pieza.codigoMaterial) {
    return vacio;
  }
  const proveedor = proveedorVigente(materiales.get(pieza.codigoMaterial));
  if (!proveedor) {
    return { ...vacio, estado: 'sin-precio' };
  }
  return {
    idPiezaModelo: pieza.idPiezaModelo,
    estado: proveedor.moneda === MONEDA_PRECOSTO ? 'calculado' : 'otra-moneda',
    proveedor: proveedor.proveedor,
    precio: proveedor.precio,
    moneda: proveedor.moneda,
    unidadCompra: proveedor.unidadCompra,
    costo: pieza.consumo * proveedor.precio,
  };
}

export function renglonesImporte(
  importes: IImporteCombinacion[],
  departamentos: Pick<IRegistroBasico, 'id' | 'descripcion'>[],
  centrosCostos: Pick<IRegistroBasico, 'id' | 'codigo' | 'descripcion'>[],
): IRenglonImportePrecosto[] {
  return importes.map((item) => {
    const centro = centrosCostos.find((registro) => registro.id === item.idCentroCosto);
    return {
      ...item,
      departamento: departamentos.find((registro) => registro.id === item.idDepartamento)?.descripcion ?? 'Departamento ' + item.idDepartamento,
      centroCosto: centro ? centro.codigo + ' · ' + centro.descripcion : 'Centro ' + item.idCentroCosto,
    };
  });
}

export function precostoPiezas(piezas: IPiezaPrecosto[], materiales: IMaterial[], importes: IRenglonImportePrecosto[] = []): IPrecostoCombinacion {
  const porCodigo = new Map(materiales.map((material) => [material.codigo, material]));
  const renglones = piezas.map((pieza) => precioPieza(pieza, porCodigo));
  const calculados = renglones.filter((renglon) => renglon.estado === 'calculado');
  const totalMateriales = calculados.length ? calculados.reduce((suma, renglon) => suma + (renglon.costo ?? 0), 0) : null;
  const totalImportes = importes.reduce((suma, item) => suma + item.importe, 0);
  return {
    renglones,
    totalMateriales,
    importes,
    totalImportes,
    total: totalMateriales === null && !importes.length ? null : (totalMateriales ?? 0) + totalImportes,
    moneda: MONEDA_PRECOSTO,
    sinMaterial: renglones.filter((renglon) => renglon.estado === 'sin-material').length,
    sinPrecio: renglones.filter((renglon) => renglon.estado === 'sin-precio').length,
    otraMoneda: renglones.filter((renglon) => renglon.estado === 'otra-moneda').length,
  };
}

export function textoPrecioProveedor(proveedor: Pick<IProveedorMaterial, 'precio' | 'moneda' | 'unidadCompra'>): string {
  return proveedor.precio.toLocaleString('es-MX', DECIMALES_PRECIO) + ' ' + proveedor.moneda + ' / ' + proveedor.unidadCompra;
}

export function textoPrecio(renglon: IRenglonPrecosto | undefined): string {
  if (!renglon || renglon.estado === 'sin-material') {
    return '—';
  }
  if (renglon.estado === 'sin-precio' || renglon.precio === null) {
    return 'Sin precio';
  }
  return textoPrecioProveedor({ precio: renglon.precio, moneda: renglon.moneda ?? '', unidadCompra: renglon.unidadCompra ?? '' });
}

export function textoCosto(renglon: IRenglonPrecosto | undefined): string {
  if (!renglon || renglon.costo === null) {
    return '—';
  }
  const costo = renglon.costo.toLocaleString('es-MX', DECIMALES_COSTO);
  return renglon.estado === 'otra-moneda' ? costo + ' ' + renglon.moneda + ' · no se suma' : costo;
}

export function textoMonto(monto: number | null, moneda = MONEDA_PRECOSTO): string {
  return monto === null ? '—' : '$' + monto.toLocaleString('es-MX', DECIMALES_COSTO) + ' ' + moneda;
}

export function textoTotalPrecosto(precosto: IPrecostoCombinacion): string {
  return textoMonto(precosto.total, precosto.moneda);
}

export function textoMaterialesPrecosto(precosto: IPrecostoCombinacion): string {
  return textoMonto(precosto.totalMateriales, precosto.moneda);
}

export function textoImportesPrecosto(precosto: IPrecostoCombinacion): string {
  return precosto.importes.length ? textoMonto(precosto.totalImportes, precosto.moneda) : 'Sin importes';
}

export function avisosPrecosto(precosto: IPrecostoCombinacion): string[] {
  const avisos: string[] = [];
  if (precosto.sinPrecio) {
    avisos.push(precosto.sinPrecio + (precosto.sinPrecio === 1 ? ' pieza con material sin precio' : ' piezas con material sin precio'));
  }
  if (precosto.otraMoneda) {
    avisos.push(precosto.otraMoneda + (precosto.otraMoneda === 1 ? ' pieza' : ' piezas') + ' en otra moneda (no se suman)');
  }
  if (precosto.sinMaterial) {
    avisos.push(precosto.sinMaterial + (precosto.sinMaterial === 1 ? ' pieza sin material' : ' piezas sin material'));
  }
  return avisos;
}

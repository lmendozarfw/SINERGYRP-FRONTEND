import { ETIQUETAS_TIPO_UNIDAD_MEDIDA, MONEDA_PRECOSTO } from '../constantes/ingenieria-producto.constantes';
import { IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';
import { IRegistroBasico, IRegistroCatalogo, TipoUnidadMedida } from '../modelos/catalogo.interface';
import { IDetalleCombinacion, IImporteCombinacion } from '../modelos/combinacion.interface';
import { IPiezaPrecosto, IPrecostoCombinacion, IRenglonImportePrecosto, IRenglonPrecosto, IContextoPrecosto, IContextoPrecostoDetalle } from '../modelos/precosto.interface';
import { proveedorVigente } from './proveedores.utilidades';

const DECIMALES_PRECIO = { minimumFractionDigits: 2, maximumFractionDigits: 4 };
const DECIMALES_COSTO = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
const DECIMALES_FACTOR = { minimumFractionDigits: 0, maximumFractionDigits: 4 };

export function factorMaterial(material: Pick<IMaterial, 'idUnidadCompra' | 'idUnidadConsumo' | 'factorEquivalencia'>): number | null {
  if (material.idUnidadCompra === material.idUnidadConsumo) {
    return 1;
  }
  return material.factorEquivalencia && material.factorEquivalencia > 0 ? material.factorEquivalencia : null;
}

export function tallasMaterialBase(detalle: Pick<IDetalleCombinacion, 'equivalencias'>, tallasModelo: string[], tallaBase: string): Map<number, string> {
  const punto = tallasModelo.indexOf(tallaBase) + 1;
  const tallas = new Map<number, string>();
  if (!punto) {
    return tallas;
  }
  for (const tamano of detalle.equivalencias ?? []) {
    const talla = tamano.valores[punto];
    if (tamano.tipo === 'tamano' && tamano.idPiezaModelo !== null && talla) {
      tallas.set(tamano.idPiezaModelo, talla);
    }
  }
  return tallas;
}

function precioProveedor(material: IMaterial, proveedor: IProveedorMaterial, tallaMaterial: string | null, corridas: IContextoPrecosto['corridas']): { precio: number; costoGeneral: boolean } {
  if (!material.controlCorrida) {
    return { precio: proveedor.precio, costoGeneral: false };
  }
  const corrida = corridas.find((item) => item.id === material.idCorrida);
  const punto = tallaMaterial && corrida ? corrida.tallas.indexOf(tallaMaterial) + 1 : 0;
  const porTalla = punto ? proveedor.costosPorPunto?.[punto] : undefined;
  return porTalla === undefined ? { precio: proveedor.precio, costoGeneral: true } : { precio: porTalla, costoGeneral: false };
}

export function precioPieza(pieza: IPiezaPrecosto, contexto: IContextoPrecosto, materiales: Map<string, IMaterial>): IRenglonPrecosto {
  const vacio: IRenglonPrecosto = {
    idPiezaModelo: pieza.idPiezaModelo,
    estado: 'sin-material',
    proveedor: null,
    precio: null,
    moneda: null,
    unidadCompra: null,
    unidadConsumo: null,
    factor: null,
    tallaMaterial: null,
    costoGeneral: false,
    tipoCambio: null,
    costo: null,
  };
  if (!pieza.codigoMaterial) {
    return vacio;
  }
  const material = materiales.get(pieza.codigoMaterial);
  const proveedor = proveedorVigente(material);
  if (!material || !proveedor) {
    return { ...vacio, estado: 'sin-precio' };
  }
  const unidad = (id: number | null) => contexto.unidades.find((item) => item.id === id)?.codigo ?? null;
  const factor = factorMaterial(material);
  const { precio, costoGeneral } = precioProveedor(material, proveedor, pieza.tallaMaterial, contexto.corridas);
  const tipoCambio = proveedor.moneda === MONEDA_PRECOSTO ? null : contexto.tiposCambio.find((item) => item.moneda === proveedor.moneda) ?? null;
  const renglon: IRenglonPrecosto = {
    ...vacio,
    proveedor: proveedor.proveedor,
    precio,
    moneda: proveedor.moneda,
    unidadCompra: unidad(material.idUnidadCompra),
    unidadConsumo: unidad(material.idUnidadConsumo),
    factor,
    tallaMaterial: material.controlCorrida ? pieza.tallaMaterial : null,
    costoGeneral,
    tipoCambio,
  };
  if (factor === null) {
    return { ...renglon, estado: 'sin-factor' };
  }
  const costo = (precio / factor) * pieza.consumo;
  if (proveedor.moneda !== MONEDA_PRECOSTO && !tipoCambio) {
    return { ...renglon, estado: 'otra-moneda', costo };
  }
  return { ...renglon, estado: 'calculado', costo: costo * (tipoCambio?.tipoCambio ?? 1) };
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

export function precostoPiezas(piezas: IPiezaPrecosto[], contexto: IContextoPrecosto, importes: IRenglonImportePrecosto[] = []): IPrecostoCombinacion {
  const porCodigo = new Map(contexto.materiales.map((material) => [material.codigo, material]));
  const renglones = piezas.map((pieza) => precioPieza(pieza, contexto, porCodigo));
  const calculados = renglones.filter((renglon) => renglon.estado === 'calculado');
  const totalMateriales = calculados.length ? calculados.reduce((suma, renglon) => suma + (renglon.costo ?? 0), 0) : null;
  const totalImportes = importes.reduce((suma, item) => suma + item.importe, 0);
  const tiposCambio = new Map(calculados.filter((renglon) => renglon.tipoCambio).map((renglon) => [renglon.tipoCambio!.moneda, renglon.tipoCambio!]));
  const contar = (estado: IRenglonPrecosto['estado']) => renglones.filter((renglon) => renglon.estado === estado).length;
  return {
    renglones,
    totalMateriales,
    importes,
    totalImportes,
    total: totalMateriales === null && !importes.length ? null : (totalMateriales ?? 0) + totalImportes,
    moneda: MONEDA_PRECOSTO,
    tiposCambio: [...tiposCambio.values()],
    sinMaterial: contar('sin-material'),
    sinPrecio: contar('sin-precio'),
    sinFactor: contar('sin-factor'),
    otraMoneda: contar('otra-moneda'),
    costoGeneral: calculados.filter((renglon) => renglon.costoGeneral).length,
  };
}

export function precostoDetalle(
  detalle: IDetalleCombinacion,
  piezasModelo: Pick<IPiezaModelo, 'id' | 'consumo'>[],
  tallasModelo: string[],
  tallaBase: string,
  contexto: IContextoPrecostoDetalle,
): IPrecostoCombinacion {
  const consumos = new Map(piezasModelo.map((pieza) => [pieza.id, pieza.consumo]));
  const tallas = tallasMaterialBase(detalle, tallasModelo, tallaBase);
  return precostoPiezas(
    detalle.piezas.map((pieza) => ({
      idPiezaModelo: pieza.idPiezaModelo,
      codigoMaterial: pieza.codigoMaterial,
      consumo: consumos.get(pieza.idPiezaModelo) ?? 0,
      tallaMaterial: tallas.get(pieza.idPiezaModelo) ?? null,
    })),
    contexto,
    renglonesImporte(detalle.importes, contexto.departamentos, contexto.centrosCostos),
  );
}

export function textoPrecioProveedor(precio: number, moneda: string, unidadCompra: string | null): string {
  return precio.toLocaleString('es-MX', DECIMALES_PRECIO) + ' ' + moneda + ' / ' + (unidadCompra ?? '—');
}

export function avisoFactorMaterial(material: Pick<IMaterial, 'idUnidadCompra' | 'idUnidadConsumo' | 'factorEquivalencia'>, unidades: IRegistroCatalogo[]): string | null {
  if (factorMaterial(material) !== null) {
    return null;
  }
  const describir = (id: number | null) => {
    const unidad = unidades.find((registro) => registro.id === id);
    const tipo = ETIQUETAS_TIPO_UNIDAD_MEDIDA[unidad?.valorExtra as TipoUnidadMedida];
    return unidad ? unidad.codigo + (tipo ? ' (' + tipo.toLowerCase() + ')' : '') : 'sin unidad';
  };
  const compra = unidades.find((registro) => registro.id === material.idUnidadCompra)?.valorExtra;
  const consumo = unidades.find((registro) => registro.id === material.idUnidadConsumo)?.valorExtra;
  const distintoTipo = !!compra && !!consumo && compra !== consumo ? ', que miden cosas distintas' : '';
  return 'Falta el factor de equivalencia: se compra en ' + describir(material.idUnidadCompra) + ' y se consume en ' + describir(material.idUnidadConsumo) + distintoTipo
    + '. Almacén debe capturarlo; mientras tanto las piezas con este material salen «sin factor» en el precosto.';
}

export function textoFactor(factor: number | null, unidadCompra: string | null, unidadConsumo: string | null): string {
  if (factor === null) {
    return 'Sin factor';
  }
  return '1 ' + (unidadCompra ?? '—') + ' = ' + factor.toLocaleString('es-MX', DECIMALES_FACTOR) + ' ' + (unidadConsumo ?? '—');
}

export function textoPrecio(renglon: IRenglonPrecosto | undefined): string {
  if (!renglon || renglon.estado === 'sin-material') {
    return '—';
  }
  if (renglon.estado === 'sin-precio' || renglon.precio === null) {
    return 'Sin precio';
  }
  const partes = [textoPrecioProveedor(renglon.precio, renglon.moneda ?? '', renglon.unidadCompra)];
  if (renglon.unidadCompra !== renglon.unidadConsumo || renglon.factor === null) {
    partes.push(textoFactor(renglon.factor, renglon.unidadCompra, renglon.unidadConsumo));
  }
  if (renglon.costoGeneral) {
    partes.push('costo general, sin talla');
  } else if (renglon.tallaMaterial) {
    partes.push('talla ' + renglon.tallaMaterial);
  }
  return partes.join(' · ');
}

export function textoCosto(renglon: IRenglonPrecosto | undefined): string {
  if (!renglon) {
    return '—';
  }
  if (renglon.estado === 'sin-factor') {
    return 'Sin factor';
  }
  if (renglon.costo === null) {
    return '—';
  }
  const costo = renglon.costo.toLocaleString('es-MX', DECIMALES_COSTO);
  return renglon.estado === 'otra-moneda' ? costo + ' ' + renglon.moneda + ' · sin tipo de cambio, no se suma' : costo;
}

export function textoFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.slice(0, 10).split('-');
  return dia + '/' + mes + '/' + anio;
}

export function textoTiposCambio(precosto: IPrecostoCombinacion): string {
  return precosto.tiposCambio
    .map((item) => item.moneda + ': TC ' + item.tipoCambio.toLocaleString('es-MX', DECIMALES_PRECIO) + ' del ' + textoFecha(item.fecha))
    .join(' · ');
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
  if (precosto.sinFactor) {
    avisos.push(precosto.sinFactor + (precosto.sinFactor === 1 ? ' pieza con material sin factor' : ' piezas con material sin factor') + ' de compra a consumo');
  }
  if (precosto.otraMoneda) {
    avisos.push(precosto.otraMoneda + (precosto.otraMoneda === 1 ? ' pieza' : ' piezas') + ' en otra moneda sin tipo de cambio (no se suman)');
  }
  if (precosto.costoGeneral) {
    avisos.push(precosto.costoGeneral + (precosto.costoGeneral === 1 ? ' pieza' : ' piezas') + ' con costo general, sin talla');
  }
  if (precosto.sinMaterial) {
    avisos.push(precosto.sinMaterial + (precosto.sinMaterial === 1 ? ' pieza sin material' : ' piezas sin material'));
  }
  return avisos;
}

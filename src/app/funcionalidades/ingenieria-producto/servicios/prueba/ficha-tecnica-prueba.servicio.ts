import { inject, Injectable } from '@angular/core';
import { ETIQUETAS_ESTADO_COMBINACION } from '../../constantes/ingenieria-producto.constantes';
import { avisosPrecosto, precostoPiezas, renglonesImporte, tallasMaterialBase, textoCosto, textoMaterialesPrecosto, textoMonto, textoPrecio, textoTiposCambio, textoTotalPrecosto } from '../../utilidades/precosto.utilidades';
import { tallasCorrida } from '../../utilidades/corrida.utilidades';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { FichaTecnicaServicio } from '../ficha-tecnica.servicio';

const ANCHO_PAGINA = 792;
const ALTO_PAGINA = 612;
const MARGEN = 48;
const INTERLINEA = 15;
const MAXIMO_CODIGO_LATIN1 = 255;

interface ILineaPdf {
  texto: string;
  tamano: number;
}

@Injectable({ providedIn: 'root' })
export class FichaTecnicaServicioPrueba implements FichaTecnicaServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  generarPdf(idModelo: number, idCombinacion: number, incluirPrecosto: boolean): Promise<Blob> {
    const modelo = this.datos.modelos.find((item) => item.id === idModelo);
    const combinacion = modelo?.combinaciones.find((item) => item.id === idCombinacion);
    if (!modelo || !combinacion) {
      return this.datos.rechazar('La combinación ya no existe.');
    }
    const detalles = new Map(combinacion.detalle.piezas.map((pieza) => [pieza.idPiezaModelo, pieza.codigoMaterial]));
    const conMaterial = modelo.piezas.filter((piezaModelo) => this.datos.piezas.find((item) => item.id === piezaModelo.idPieza)?.tipo === 'pieza');
    const corrida = this.datos.corridas.find((item) => item.id === modelo.idCorrida);
    const tallas = tallasMaterialBase(combinacion.detalle, tallasCorrida(corrida), corrida?.tallaBase ?? '');
    const precosto = precostoPiezas(
      conMaterial.map((piezaModelo) => ({ idPiezaModelo: piezaModelo.id, codigoMaterial: detalles.get(piezaModelo.id) ?? null, consumo: piezaModelo.consumo, tallaMaterial: tallas.get(piezaModelo.id) ?? null })),
      { materiales: this.datos.materiales, unidades: this.datos.registros['unidades-medida'], corridas: this.datos.corridas, tiposCambio: this.datos.tiposCambio },
      renglonesImporte(combinacion.detalle.importes ?? [], this.datos.departamentos, this.datos.registros['centros-costos']),
    );
    const piezas = conMaterial.map((piezaModelo, indice) => {
      const pieza = this.datos.piezas.find((item) => item.id === piezaModelo.idPieza)!;
      const renglon = precosto.renglones[indice];
      const costo = incluirPrecosto ? '  ·  precio ' + textoPrecio(renglon) + '  ·  costo ' + textoCosto(renglon) : '';
      return { texto: pieza.codigo + ' ' + pieza.descripcion + '  ·  ' + (detalles.get(piezaModelo.id) ?? 'sin material') + '  ·  consumo ' + piezaModelo.consumo + costo, tamano: 9 };
    });
    const resumen: ILineaPdf[] = incluirPrecosto
      ? [
        { texto: '', tamano: 9 },
        { texto: 'Materiales por par: ' + textoMaterialesPrecosto(precosto) + (avisosPrecosto(precosto).length ? '  (' + avisosPrecosto(precosto).join(' · ') + ')' : ''), tamano: 9 },
        ...precosto.importes.map((importe) => ({ texto: 'Importe ' + importe.departamento + ' · ' + importe.centroCosto + ': ' + textoMonto(importe.importe), tamano: 9 })),
        ...(precosto.tiposCambio.length ? [{ texto: 'Moneda extranjera convertida con ' + textoTiposCambio(precosto), tamano: 9 }] : []),
        { texto: 'Precosto por par: ' + textoTotalPrecosto(precosto), tamano: 11 },
      ]
      : [];
    const fraccion = this.datos.registros['fracciones-arancelarias'].find((item) => item.id === combinacion.idFraccionArancelaria);
    const lineas: ILineaPdf[] = [
      { texto: 'Ficha técnica de ejemplo', tamano: 18 },
      { texto: 'Modelo ' + modelo.codigo + ' · ' + modelo.descripcion, tamano: 11 },
      { texto: 'Combinación ' + combinacion.codigo + ' · ' + ETIQUETAS_ESTADO_COMBINACION[combinacion.estado] + ' · V' + combinacion.version, tamano: 11 },
      { texto: 'Fracción arancelaria ' + (fraccion ? fraccion.codigo : 'sin capturar') + '  ·  Leyenda ' + (combinacion.leyendaFacturacion ?? 'sin capturar'), tamano: 9 },
      { texto: 'Generada el ' + new Date().toLocaleString('es-MX'), tamano: 9 },
      { texto: '', tamano: 9 },
      { texto: 'Lista de materiales', tamano: 12 },
      ...piezas,
      ...resumen,
      { texto: '', tamano: 9 },
      { texto: 'PDF de ejemplo generado en el navegador. El definitivo lo genera el servidor con el formato de la vista previa.', tamano: 8 },
    ];
    return this.datos.responder(this.documento(lineas));
  }

  private documento(lineas: ILineaPdf[]): Blob {
    const maximo = Math.floor((ALTO_PAGINA - MARGEN * 2) / INTERLINEA);
    const contenido = lineas.slice(0, maximo).map((linea, indice) =>
      'BT /F1 ' + linea.tamano + ' Tf ' + MARGEN + ' ' + (ALTO_PAGINA - MARGEN - indice * INTERLINEA) + ' Td (' + this.escapar(linea.texto) + ') Tj ET',
    ).join('\n');
    const objetos = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + ANCHO_PAGINA + ' ' + ALTO_PAGINA + '] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
      '<< /Length ' + contenido.length + ' >>\nstream\n' + contenido + '\nendstream',
    ];
    let pdf = '%PDF-1.4\n';
    const posiciones = objetos.map((objeto, indice) => {
      const posicion = pdf.length;
      pdf += (indice + 1) + ' 0 obj\n' + objeto + '\nendobj\n';
      return posicion;
    });
    const inicioXref = pdf.length;
    pdf += 'xref\n0 ' + (objetos.length + 1) + '\n0000000000 65535 f \n';
    pdf += posiciones.map((posicion) => String(posicion).padStart(10, '0') + ' 00000 n \n').join('');
    pdf += 'trailer\n<< /Size ' + (objetos.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + inicioXref + '\n%%EOF';
    const bytes = Uint8Array.from(pdf, (caracter) => caracter.charCodeAt(0));
    return new Blob([bytes], { type: 'application/pdf' });
  }

  private escapar(texto: string): string {
    return Array.from(texto, (caracter) => (caracter.charCodeAt(0) > MAXIMO_CODIGO_LATIN1 ? '-' : caracter))
      .join('')
      .replace(/[()\\]/g, (caracter) => '\\' + caracter);
  }
}

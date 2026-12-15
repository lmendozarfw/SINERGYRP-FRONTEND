import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Injector, input, output, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import {
  ETIQUETAS_CONSTRUCCION,
  ETIQUETAS_ORIGEN_MODELO,
  ETIQUETAS_REVISION_MODELO,
  ETIQUETAS_GENERO,
  FORMATOS_VIDEO,
  LARGO_MAXIMO_CODIGO_MODELO,
  OPCIONES_CONSTRUCCION,
  OPCIONES_GENERO,
  OPCIONES_RECIO,
  SEVERIDAD_REVISION_MODELO,
} from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICorrida } from '../../../modelos/corrida.interface';
import { IFotoArchivo } from '../../../modelos/foto-archivo.interface';
import { IMolde } from '../../../modelos/horma-molde.interface';
import { DATOS_GENERALES_VACIOS, IAltaModelo, IDatosGeneralesModelo, IModelo } from '../../../modelos/modelo.interface';
import { IPieza } from '../../../modelos/pieza.interface';
import { piezasConMaterial } from '../../../utilidades/combinacion.utilidades';
import { etiquetaColeccion } from '../../../utilidades/filtros-modelo.utilidades';
import { agregarFotos, marcarFotoPrincipal, quitarFoto } from '../../../utilidades/fotos.utilidades';
import { GaleriaFotosComponente } from '../../comunes/galeria-fotos/galeria-fotos.componente';

type IOpcionRegistro = Pick<IRegistroCatalogo, 'id' | 'codigo' | 'descripcion' | 'activo'>;

export interface IOpcionesDatosGenerales {
  categorias: IRegistroCatalogo[];
  marcas: IRegistroCatalogo[];
  lineas: IRegistroCatalogo[];
  hormas: IMolde[];
  moldes: IMolde[];
  fracciones: IRegistroCatalogo[];
  colecciones: IRegistroCatalogo[];
  corridas: ICorrida[];
  piezas: IPieza[];
}

@Component({
  selector: 'app-datos-generales-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormField, PIcon, ButtonDirective, InputText, Select, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente, GaleriaFotosComponente],
  templateUrl: './datos-generales-modelo.componente.html',
})
export class DatosGeneralesModeloComponente {
  private readonly injector = inject(Injector);

  readonly modelo = input<IModelo | null>(null);
  readonly opciones = input.required<IOpcionesDatosGenerales>();
  readonly procesando = input(false);

  readonly crear = output<IAltaModelo>();
  readonly agregarFotos = output<File[]>();
  readonly quitarFoto = output<number>();
  readonly marcarFotoPrincipal = output<number>();
  readonly subirVideo = output<File>();
  readonly quitarVideo = output<void>();

  protected readonly generos = OPCIONES_GENERO;
  protected readonly etiquetasRevision = ETIQUETAS_REVISION_MODELO;
  protected readonly severidadRevision = SEVERIDAD_REVISION_MODELO;
  protected readonly etiquetasOrigen = ETIQUETAS_ORIGEN_MODELO;
  protected readonly construcciones = OPCIONES_CONSTRUCCION;
  protected readonly recios = OPCIONES_RECIO;
  protected readonly largoCodigo = LARGO_MAXIMO_CODIGO_MODELO;
  protected readonly formatosVideo = FORMATOS_VIDEO;
  protected readonly fotosAlta = signal<IFotoArchivo[]>([]);
  private readonly archivosAlta = new Map<number, File>();

  private readonly datos = signal<IDatosGeneralesModelo>({ ...DATOS_GENERALES_VACIOS });
  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, LARGO_MAXIMO_CODIGO_MODELO, { message: 'Usa máximo ' + LARGO_MAXIMO_CODIGO_MODELO + ' caracteres.' });
    pattern(campo.codigo, /^[A-Za-z0-9]*$/, { message: 'Solo letras y números, sin espacios ni guiones.' });
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    required(campo.idCategoria, { message: 'Elige la categoría.' });
    required(campo.idMarca, { message: 'Elige la marca.' });
    required(campo.idLinea, { message: 'Elige la línea.' });
    required(campo.genero, { message: 'Elige el género.' });
    required(campo.idHorma, { message: 'Elige la horma.' });
  }, { injector: this.injector });

  protected readonly fichas = computed(() => {
    const modelo = this.modelo();
    const opciones = this.opciones();
    if (!modelo) {
      return null;
    }
    const nombre = (lista: IOpcionRegistro[], id: number | null) => {
      const registro = lista.find((item) => item.id === id);
      return registro ? registro.codigo + ' · ' + registro.descripcion : '—';
    };
    const horma = opciones.hormas.find((item) => item.id === modelo.idHorma);
    const molde = opciones.moldes.find((item) => item.id === modelo.idMolde);
    const coleccion = opciones.colecciones.find((item) => item.id === modelo.idColeccion);
    const corridaDe = (registro?: IMolde) => opciones.corridas.find((corrida) => corrida.id === registro?.idCorrida)?.codigo;
    return {
      identificacion: [
        { etiqueta: 'Código', valor: modelo.codigo },
        { etiqueta: 'Descripción', valor: modelo.descripcion },
        { etiqueta: 'Categoría', valor: nombre(opciones.categorias, modelo.idCategoria) },
        { etiqueta: 'Marca', valor: nombre(opciones.marcas, modelo.idMarca) },
        { etiqueta: 'Línea', valor: nombre(opciones.lineas, modelo.idLinea) },
        { etiqueta: 'Género', valor: modelo.genero ? ETIQUETAS_GENERO[modelo.genero] : '—' },
        { etiqueta: 'Colección', valor: coleccion ? etiquetaColeccion(coleccion) : 'Sin colección' },
      ],
      construccion: [
        { etiqueta: 'Horma', valor: nombre(opciones.hormas, modelo.idHorma) + (corridaDe(horma) ? ' · corrida ' + corridaDe(horma) : '') },
        { etiqueta: 'Molde', valor: nombre(opciones.moldes, modelo.idMolde) + (corridaDe(molde) ? ' · corrida ' + corridaDe(molde) : '') },
        { etiqueta: 'Construcción', valor: modelo.construccion ? modelo.construccion + ' · ' + ETIQUETAS_CONSTRUCCION[modelo.construccion] : '—' },
        { etiqueta: 'Recio', valor: modelo.recio ?? '—' },
      ],
      comercioExterior: [
        { etiqueta: 'Clave SAT', valor: modelo.claveSat || 'Sin capturar' },
        { etiqueta: 'Fracción arancelaria', valor: nombre(opciones.fracciones, modelo.idFraccionArancelaria) },
      ],
      anioAlta: String(modelo.fechaAlta.getFullYear()),
      piezasPorPar: piezasConMaterial(modelo.piezas, opciones.piezas).length,
    };
  });

  protected opcionesSelect(lista: IOpcionRegistro[]): { etiqueta: string; valor: number | undefined }[] {
    return lista.filter((item) => item.activo).map((item) => ({ etiqueta: item.codigo + ' · ' + item.descripcion, valor: item.id }));
  }

  protected opcionesColeccion(): { etiqueta: string; valor: number | undefined }[] {
    return this.opciones().colecciones.filter((item) => item.activo).map((item) => ({ etiqueta: etiquetaColeccion(item), valor: item.id }));
  }

  protected agregarFotosAlta(archivos: File[]): void {
    const primerId = this.fotosAlta().reduce((mayor, foto) => Math.max(mayor, foto.id), 0) + 1;
    archivos.forEach((archivo, indice) => this.archivosAlta.set(primerId + indice, archivo));
    this.fotosAlta.update((fotos) => agregarFotos(fotos, archivos.map((archivo) => ({ ruta: URL.createObjectURL(archivo), principal: false })), primerId));
  }

  protected quitarFotoAlta(id: number): void {
    const foto = this.fotosAlta().find((item) => item.id === id);
    if (foto) {
      URL.revokeObjectURL(foto.ruta);
    }
    this.archivosAlta.delete(id);
    this.fotosAlta.update((fotos) => quitarFoto(fotos, id));
  }

  protected principalAlta(id: number): void {
    this.fotosAlta.update((fotos) => marcarFotoPrincipal(fotos, id));
  }

  protected abrirSelectorVideo(entrada: HTMLInputElement): void {
    if (!this.procesando()) {
      entrada.click();
    }
  }

  protected alElegirVideo(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    const archivo = entrada.files?.[0];
    entrada.value = '';
    if (archivo) {
      this.subirVideo.emit(archivo);
    }
  }

  protected guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) {
      return;
    }
    const valores = this.datos();
    this.crear.emit({
      datos: {
        ...valores,
        codigo: valores.codigo.trim().toUpperCase(),
        descripcion: valores.descripcion.trim(),
      },
      fotos: this.fotosAlta()
        .filter((foto) => this.archivosAlta.has(foto.id))
        .map((foto) => ({ archivo: this.archivosAlta.get(foto.id)!, principal: foto.principal })),
    });
  }
}

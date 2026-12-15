import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, Injector, input, output, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente, SelectorImagenComponente } from '@compartido/componentes';
import {
  ETIQUETAS_ORIGEN_MODELO,
  ETIQUETAS_REVISION_MODELO,
  ETIQUETAS_GENERO,
  OPCIONES_GENERO,
  SEVERIDAD_REVISION_MODELO,
} from '../../../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../../../modelos/catalogo.interface';
import { ICorrida } from '../../../modelos/corrida.interface';
import { IMolde } from '../../../modelos/horma-molde.interface';
import { DATOS_GENERALES_VACIOS, IDatosAltaModelo, IDatosGeneralesModelo, IModelo } from '../../../modelos/modelo.interface';

type IOpcionRegistro = Pick<IRegistroCatalogo, 'id' | 'codigo' | 'descripcion' | 'activo'>;

export interface IOpcionesDatosGenerales {
  categorias: IRegistroCatalogo[];
  marcas: IRegistroCatalogo[];
  lineas: IRegistroCatalogo[];
  hormas: IMolde[];
  moldes: IMolde[];
  fracciones: IRegistroCatalogo[];
  corridas: ICorrida[];
}

@Component({
  selector: 'app-datos-generales-modelo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormField, PIcon, ButtonDirective, InputText, Select, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente, SelectorImagenComponente],
  templateUrl: './datos-generales-modelo.componente.html',
})
export class DatosGeneralesModeloComponente {
  private readonly injector = inject(Injector);

  readonly modelo = input<IModelo | null>(null);
  readonly opciones = input.required<IOpcionesDatosGenerales>();
  readonly procesando = input(false);

  readonly crear = output<IDatosAltaModelo>();

  protected readonly generos = OPCIONES_GENERO;
  protected readonly etiquetasRevision = ETIQUETAS_REVISION_MODELO;
  protected readonly severidadRevision = SEVERIDAD_REVISION_MODELO;
  protected readonly etiquetasOrigen = ETIQUETAS_ORIGEN_MODELO;
  protected readonly imagenAlta = signal<string | null>(null);

  private readonly datos = signal<IDatosGeneralesModelo>({ ...DATOS_GENERALES_VACIOS });
  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, 10, { message: 'Usa máximo 10 caracteres.' });
    pattern(campo.codigo, /^[A-Za-z0-9]*$/, { message: 'Solo letras y números, sin espacios.' });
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
    const corridaDe = (registro?: IMolde) => opciones.corridas.find((corrida) => corrida.id === registro?.idCorrida)?.codigo;
    return {
      identificacion: [
        { etiqueta: 'Código', valor: modelo.codigo },
        { etiqueta: 'Descripción', valor: modelo.descripcion },
        { etiqueta: 'Categoría', valor: nombre(opciones.categorias, modelo.idCategoria) },
        { etiqueta: 'Marca', valor: nombre(opciones.marcas, modelo.idMarca) },
        { etiqueta: 'Línea', valor: nombre(opciones.lineas, modelo.idLinea) },
        { etiqueta: 'Género', valor: modelo.genero ? ETIQUETAS_GENERO[modelo.genero] : '—' },
      ],
      construccion: [
        { etiqueta: 'Horma', valor: nombre(opciones.hormas, modelo.idHorma) + (corridaDe(horma) ? ' · corrida ' + corridaDe(horma) : '') },
        { etiqueta: 'Molde', valor: nombre(opciones.moldes, modelo.idMolde) + (corridaDe(molde) ? ' · corrida ' + corridaDe(molde) : '') },
        { etiqueta: 'Construcción', valor: modelo.construccion || '—' },
        { etiqueta: 'Recio', valor: modelo.recio || '—' },
      ],
      comercioExterior: [
        { etiqueta: 'Clave SAT', valor: modelo.claveSat || 'Sin capturar' },
        { etiqueta: 'Fracción arancelaria', valor: nombre(opciones.fracciones, modelo.idFraccionArancelaria) },
      ],
    };
  });

  protected opcionesSelect(lista: IOpcionRegistro[]): { etiqueta: string; valor: number | undefined }[] {
    return lista.filter((item) => item.activo).map((item) => ({ etiqueta: item.codigo + ' · ' + item.descripcion, valor: item.id }));
  }

  protected alElegirImagen(archivo: File): void {
    this.imagenAlta.set(URL.createObjectURL(archivo));
  }

  protected guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) {
      return;
    }
    const valores = this.datos();
    this.crear.emit({
      ...valores,
      codigo: valores.codigo.trim().toUpperCase(),
      descripcion: valores.descripcion.trim(),
      imagenUrl: this.imagenAlta(),
    });
  }
}

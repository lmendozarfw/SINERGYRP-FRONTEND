import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, output, signal } from '@angular/core';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { FORMATOS_FOTO, TAMANIO_MAXIMO_FOTO_MB } from '../../../constantes/ingenieria-producto.constantes';
import { IFotoArchivo } from '../../../modelos/foto-archivo.interface';
import { fotoPrincipal } from '../../../utilidades/fotos.utilidades';

@Component({
  selector: 'app-galeria-fotos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PIcon, ButtonDirective],
  templateUrl: './galeria-fotos.componente.html',
})
export class GaleriaFotosComponente {
  readonly fotos = input<IFotoArchivo[]>([]);
  readonly descripcion = input('Foto');
  readonly editable = input(false);
  readonly procesando = input(false);

  readonly agregar = output<File[]>();
  readonly quitar = output<number>();
  readonly marcarPrincipal = output<number>();

  protected readonly formatos = FORMATOS_FOTO;
  protected readonly tamanioMaximo = TAMANIO_MAXIMO_FOTO_MB;
  protected readonly rechazadas = signal<string[]>([]);
  protected readonly idSeleccionada = linkedSignal<IFotoArchivo[], number | null>({
    source: this.fotos,
    computation: (fotos, previo) => (previo && fotos.some((foto) => foto.id === previo.value) ? previo.value : fotoPrincipal(fotos)?.id ?? null),
  });
  protected readonly seleccionada = computed(() => this.fotos().find((foto) => foto.id === this.idSeleccionada()) ?? null);

  protected abrirSelector(entrada: HTMLInputElement): void {
    if (!this.procesando()) {
      entrada.click();
    }
  }

  protected alElegirArchivos(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    const archivos = Array.from(entrada.files ?? []);
    entrada.value = '';
    const permitidos = this.formatos.split(',');
    const limite = this.tamanioMaximo * 1024 * 1024;
    const validos = archivos.filter((archivo) => permitidos.includes(archivo.type) && archivo.size <= limite);
    this.rechazadas.set(archivos.filter((archivo) => !validos.includes(archivo)).map((archivo) => archivo.name));
    if (validos.length) {
      this.agregar.emit(validos);
    }
  }
}

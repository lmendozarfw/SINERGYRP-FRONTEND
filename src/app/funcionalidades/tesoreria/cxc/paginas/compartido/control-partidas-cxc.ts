import { computed, signal } from '@angular/core';
import { IProductoFacturaOption } from '@funcionalidades/tesoreria/cxc/modelos/factura-catalogos';
import {
  calcularPartida,
  crearPartidaFacturaVacia,
  IPartidaFacturaFormulario,
} from '@funcionalidades/tesoreria/cxc/modelos/factura-formulario.interface';
import {
  IImpuestoValorChange,
  IPartidaSeleccionChange,
  IPartidaValorChange,
} from '@funcionalidades/tesoreria/cxc/modelos/factura-vista.interface';
import { IPartidaImpuesto } from '@funcionalidades/tesoreria/modelos/partida-impuesto.interface';

export abstract class ControlPartidasCxc {
  abstract readonly opcionesProducto: IProductoFacturaOption[];

  private contadorPartidas = 0;
  private contadorImpuestos = 0;

  readonly partidas = signal<IPartidaFacturaFormulario[]>([]);
  readonly drawerVisible = signal(false);
  readonly idPartidaImpuestos = signal<string | null>(null);

  readonly partidasCalculadas = computed(() => this.partidas().map(calcularPartida));
  readonly partidaImpuestos = computed(
    () => this.partidasCalculadas().find(partida => partida.id === this.idPartidaImpuestos()) ?? null
  );

  constructor() {
    this.partidas.set([this.nuevaPartida()]);
  }

  agregarPartida(): void {
    this.partidas.update(partidas => [...partidas, this.nuevaPartida()]);
  }

  duplicarPartida(partida: IPartidaFacturaFormulario): void {
    const copia = calcularPartida({
      ...partida,
      id: `tmp-${++this.contadorPartidas}`,
      impuestos: partida.impuestos.map(impuesto => ({
        ...impuesto,
        id: `tmp-imp-${++this.contadorImpuestos}`,
      })),
    });
    this.partidas.update(partidas => {
      const indice = partidas.findIndex(item => item.id === partida.id);
      const copias = [...partidas];
      copias.splice(indice + 1, 0, copia);
      return copias;
    });
  }

  eliminarPartida(id: string): void {
    this.partidas.update(partidas => partidas.length === 1
      ? [crearPartidaFacturaVacia(id, 1)]
      : partidas.filter(partida => partida.id !== id));
    if (this.idPartidaImpuestos() === id) this.cerrarImpuestos();
  }

  cambiarTipoDescuento(cambio: IPartidaSeleccionChange): void {
    this.partidas.update(partidas => partidas.map(partida => partida.id === cambio.id
      ? calcularPartida({
          ...partida,
          tipoDescuento: cambio.valor,
          porcentajeDescuento: null,
          descuento: 0,
        })
      : partida));
  }

  actualizarPartida(id: string, campo: keyof IPartidaFacturaFormulario, valor: unknown): void {
    this.partidas.update(partidas => partidas.map(partida =>
      partida.id === id ? calcularPartida({ ...partida, [campo]: valor }) : partida
    ));
  }

  actualizarPartidaDesdeVista(cambio: IPartidaValorChange): void {
    this.actualizarPartida(cambio.id, cambio.campo, cambio.valor);
  }

  alCambiarProducto(cambio: IPartidaSeleccionChange): void {
    const producto = this.opcionesProducto.find(opcion => opcion.valor === cambio.valor);
    this.partidas.update(partidas => partidas.map(partida => {
      if (partida.id !== cambio.id) return partida;
      return calcularPartida({
        ...partida,
        idProductoServicioSat: cambio.valor,
        idUnidadMedidaSat: producto?.unidad ?? partida.idUnidadMedidaSat,
        concepto: partida.concepto || producto?.etiqueta.split(' · ')[1] || '',
      });
    }));
  }

  cambiarObjetoImp(cambio: IPartidaSeleccionChange): void {
    const objetoImp = (['01', '02', '03', '04'].includes(cambio.valor) ? cambio.valor : '02') as IPartidaFacturaFormulario['objetoImp'];
    this.partidas.update(partidas => partidas.map(partida => partida.id === cambio.id
      ? calcularPartida({
          ...partida,
          objetoImp,
          impuestos: objetoImp === '02' ? partida.impuestos : [],
        })
      : partida));
  }

  abrirImpuestos(partida: IPartidaFacturaFormulario): void {
    if (partida.objetoImp !== '02') return;
    this.idPartidaImpuestos.set(partida.id);
    this.drawerVisible.set(true);
  }

  cerrarImpuestos(): void {
    this.drawerVisible.set(false);
    this.idPartidaImpuestos.set(null);
  }

  agregarImpuesto(): void {
    const partida = this.partidaImpuestos();
    if (!partida) return;

    const impuesto: IPartidaImpuesto = {
      id: `tmp-imp-${++this.contadorImpuestos}`,
      idPartidaDocumentoCxc: partida.id,
      impuestoSat: 'IVA',
      tipoFactor: 'Tasa',
      tasaOCuota: 0.16,
      esRetencion: false,
      base: Math.round((partida.subtotal - partida.descuento) * 100) / 100,
      importe: 0,
    };
    this.partidas.update(partidas => partidas.map(item => item.id === partida.id
      ? calcularPartida({ ...item, impuestos: [...item.impuestos, impuesto] })
      : item));
  }

  actualizarImpuesto(idImpuesto: string, campo: keyof IPartidaImpuesto, valor: unknown): void {
    const idPartida = this.idPartidaImpuestos();
    if (!idPartida) return;

    this.partidas.update(partidas => partidas.map(partida => partida.id !== idPartida
      ? partida
      : calcularPartida({
          ...partida,
          impuestos: partida.impuestos.map(impuesto => impuesto.id === idImpuesto
            ? { ...impuesto, [campo]: valor } as IPartidaImpuesto
            : impuesto),
        })));
  }

  actualizarImpuestoDesdeVista(cambio: IImpuestoValorChange): void {
    this.actualizarImpuesto(cambio.id, cambio.campo, cambio.valor);
  }

  eliminarImpuesto(idImpuesto: string): void {
    const idPartida = this.idPartidaImpuestos();
    if (!idPartida) return;

    this.partidas.update(partidas => partidas.map(partida => partida.id !== idPartida
      ? partida
      : calcularPartida({
          ...partida,
          impuestos: partida.impuestos.filter(impuesto => impuesto.id !== idImpuesto),
        })));
  }

  protected reiniciarPartidas(): void {
    this.contadorPartidas = 0;
    this.contadorImpuestos = 0;
    this.cerrarImpuestos();
    this.partidas.set([this.nuevaPartida()]);
  }

  private nuevaPartida(): IPartidaFacturaFormulario {
    return crearPartidaFacturaVacia(`tmp-${++this.contadorPartidas}`, this.partidas().length + 1);
  }
}

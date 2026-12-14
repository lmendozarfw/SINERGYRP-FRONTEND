import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, maxLength, min, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { PUNTOS_MAXIMOS_CORRIDA } from '../../../constantes/ingenieria-producto.constantes';
import { CORRIDA_VACIA, ICorrida, IEquivalenciaCorrida } from '../../../modelos/corrida.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { aplicarDiferencia, claveTalla, erroresCorrida, generarTallas, rangoCorrida } from '../../../utilidades/corrida.utilidades';

type DatosCorrida = Omit<ICorrida, 'equivalencias'>;

@Component({
  selector: 'app-catalogo-corridas',
  templateUrl: './catalogo-corridas.componente.html',
  imports: [FormsModule, FormField, PIcon, ButtonDirective, Drawer, InputNumber, InputText, Select, Table, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente],
})
export class CatalogoCorridasComponente implements OnInit {
  private readonly injector = inject(Injector);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly rango = rangoCorrida;
  protected readonly claveTalla = claveTalla;
  protected readonly puntosMaximos = PUNTOS_MAXIMOS_CORRIDA;
  protected readonly opcionesUtilizado = [
    { etiqueta: 'Modelo', valor: 'modelo' },
    { etiqueta: 'Material', valor: 'material' },
  ];
  protected readonly opcionesIntervalo = [
    { etiqueta: '0.5 (medios puntos)', valor: 0.5 },
    { etiqueta: '1 (puntos enteros)', valor: 1 },
  ];

  protected readonly drawerVisible = signal(false);
  protected readonly intentoGuardar = signal(false);
  private readonly datos = signal<DatosCorrida>(this.sinEquivalencias(CORRIDA_VACIA));
  protected readonly equivalencias = signal<IEquivalenciaCorrida[]>([]);
  protected readonly nuevaEquivalencia = signal({ codigo: '', descripcion: '', diferencia: null as number | null });

  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, 10, { message: 'Usa máximo 10 caracteres.' });
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    required(campo.tallaInicial, { message: 'Captura la talla inicial.' });
    required(campo.tallaFinal, { message: 'Captura la talla final.' });
    required(campo.tallaBase, { message: 'Captura la talla base.' });
    min(campo.tallaInicial, 0, { message: 'No puede ser negativa.' });
  }, { injector: this.injector });

  protected readonly tallas = computed(() => generarTallas(this.datos()));
  protected readonly errores = computed(() => erroresCorrida({ ...this.datos(), equivalencias: [] }));
  protected readonly tallaBase = computed(() => claveTalla(this.datos().tallaBase));
  protected readonly datosId = computed(() => this.datos().id);
  protected readonly codigoEquivalencia = (equivalencia: IEquivalenciaCorrida) => equivalencia.codigo;
  protected readonly opcionesEstado = [
    { etiqueta: 'Activo', valor: true },
    { etiqueta: 'Inactivo', valor: false },
  ];

  async ngOnInit(): Promise<void> {
    await this.store.listarCorridas();
  }

  protected abrir(corrida?: ICorrida): void {
    const base = corrida ?? CORRIDA_VACIA;
    this.datos.set(this.sinEquivalencias(base));
    this.equivalencias.set(structuredClone(base.equivalencias));
    this.nuevaEquivalencia.set({ codigo: '', descripcion: '', diferencia: null });
    this.formulario().reset();
    this.intentoGuardar.set(false);
    this.drawerVisible.set(true);
  }

  protected agregarEquivalencia(): void {
    const nueva = this.nuevaEquivalencia();
    if (!nueva.codigo.trim() || !nueva.descripcion.trim()) {
      this.isla.advertencia('Falta información', 'Captura código y descripción de la equivalencia.');
      return;
    }
    const id = this.equivalencias().reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1;
    this.equivalencias.update((lista) => [...lista, {
      id,
      codigo: nueva.codigo.trim().toUpperCase(),
      descripcion: nueva.descripcion.trim(),
      diferencia: nueva.diferencia,
      valores: nueva.diferencia === null ? {} : aplicarDiferencia(this.tallas(), nueva.diferencia),
    }]);
    this.nuevaEquivalencia.set({ codigo: '', descripcion: '', diferencia: null });
  }

  protected quitarEquivalencia(id: number): void {
    this.equivalencias.update((lista) => lista.filter((item) => item.id !== id));
  }

  protected fijarValor(id: number, talla: string, valor: string): void {
    this.equivalencias.update((lista) => lista.map((item) => (item.id === id ? { ...item, valores: { ...item.valores, [talla]: valor } } : item)));
  }

  protected fijarNueva(campo: 'codigo' | 'descripcion' | 'diferencia', valor: string | number | null): void {
    this.nuevaEquivalencia.update((actual) => ({ ...actual, [campo]: valor }));
  }

  protected async guardar(): Promise<void> {
    this.intentoGuardar.set(true);
    this.formulario().markAsTouched();
    if (this.formulario().invalid() || this.errores().length) {
      return;
    }
    const tallas = new Set(this.tallas());
    const corrida: ICorrida = {
      ...this.datos(),
      codigo: this.datos().codigo.trim().toUpperCase(),
      descripcion: this.datos().descripcion.trim(),
      equivalencias: this.equivalencias().map((item) => ({
        ...item,
        valores: Object.fromEntries(Object.entries(item.valores).filter(([talla]) => tallas.has(talla))),
      })),
    };
    try {
      await this.store.guardarCorrida(corrida);
      this.isla.exito('Corrida guardada', corrida.codigo + ' · ' + corrida.descripcion);
      this.drawerVisible.set(false);
    } catch (error: unknown) {
      this.isla.error('No se pudo guardar la corrida', error instanceof Error ? error.message : undefined);
    }
  }

  protected confirmarEliminar(corrida: ICorrida): void {
    this.confirmacion.mostrar({
      titulo: '¿Eliminar corrida?',
      mensaje: 'Se eliminará la corrida ' + corrida.codigo + '. Esta acción no se podrá deshacer.',
      tipo: 'peligro',
      textoAceptar: 'Eliminar',
      textoCancelar: 'Cancelar',
      alConfirmar: async () => {
        try {
          await this.store.eliminarCorrida(corrida.id!);
          this.isla.exito('Corrida eliminada');
        } catch (error: unknown) {
          this.isla.error('No se pudo eliminar la corrida', error instanceof Error ? error.message : undefined);
        }
      },
    });
  }

  private sinEquivalencias(corrida: ICorrida): DatosCorrida {
    const { equivalencias, ...datos } = corrida;
    return { ...datos };
  }
}

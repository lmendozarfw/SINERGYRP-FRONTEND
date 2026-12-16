import { Component, computed, inject, Injector, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { form, FormField, max, maxLength, min, required } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { Drawer } from 'primeng/drawer';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Table } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { DialogoConfirmacionServicio, EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { LARGO_MAXIMO_TALLA, PORCENTAJE_CONSUMO_MAXIMO, PUNTOS_MAXIMOS_CORRIDA } from '../../../constantes/ingenieria-producto.constantes';
import { CORRIDA_VACIA, ICorrida, IEquivalenciaCorrida } from '../../../modelos/corrida.interface';
import { CatalogosIngenieriaStore } from '../../../stores/catalogos-ingenieria.store';
import { rangoCorrida } from '../../../utilidades/corrida.utilidades';
import { auditoriaDe, sinAuditoria } from '../../../utilidades/auditoria.utilidades';
import { AuditoriaComponente } from '../../comunes/auditoria/auditoria.componente';
import { IAuditoria } from '../../../modelos/auditoria.interface';

type DatosCorrida = Omit<ICorrida, 'equivalencias' | 'tallas' | 'tallaBase'>;

type IEquivalenciaEdicion = Omit<IEquivalenciaCorrida, 'valores'> & { valores: string[] };

@Component({
  selector: 'app-catalogo-corridas',
  templateUrl: './catalogo-corridas.componente.html',
  imports: [FormsModule, FormField, PIcon, ButtonDirective, Drawer, InputNumber, InputText, Select, Table, Tag, EtiquetaFormularioComponente, MensajeAyudaErrorComponente, AuditoriaComponente],
})
export class CatalogoCorridasComponente implements OnInit {
  private readonly injector = inject(Injector);
  private readonly isla = inject(IslaNotificacionesServicio);
  private readonly confirmacion = inject(DialogoConfirmacionServicio);
  protected readonly store = inject(CatalogosIngenieriaStore);

  protected readonly rango = rangoCorrida;
  protected readonly puntosMaximos = PUNTOS_MAXIMOS_CORRIDA;
  protected readonly largoTalla = LARGO_MAXIMO_TALLA;
  protected readonly porcentajeMaximo = PORCENTAJE_CONSUMO_MAXIMO;
  protected readonly opcionesUtilizado = [
    { etiqueta: 'Modelo', valor: 'modelo' },
    { etiqueta: 'Material', valor: 'material' },
  ];
  protected readonly opcionesIntervalo = [
    { etiqueta: '0.5 (medios puntos)', valor: 0.5 },
    { etiqueta: '1 (puntos enteros)', valor: 1 },
  ];

  protected readonly drawerVisible = signal(false);
  protected readonly auditoria = signal<IAuditoria | null>(null);
  protected readonly intentoGuardar = signal(false);
  private readonly datos = signal<DatosCorrida>(this.sinEquivalencias(CORRIDA_VACIA));
  protected readonly tallas = signal<string[]>([]);
  protected readonly indiceBase = signal(0);
  protected readonly equivalencias = signal<IEquivalenciaEdicion[]>([]);
  protected readonly erroresRango = signal<string[]>([]);
  protected readonly nuevaEquivalencia = signal({ codigo: '', descripcion: '', diferencia: null as number | null });

  protected readonly formulario = form(this.datos, (campo) => {
    required(campo.codigo, { message: 'El código es obligatorio.' });
    maxLength(campo.codigo, 10, { message: 'Usa máximo 10 caracteres.' });
    required(campo.descripcion, { message: 'La descripción es obligatoria.' });
    required(campo.tallaInicial, { message: 'Captura la talla inicial.' });
    required(campo.tallaFinal, { message: 'Captura la talla final.' });
    min(campo.tallaInicial, 0, { message: 'No puede ser negativa.' });
    min(campo.porcentajeConsumo, 0, { message: 'Va de 0 a ' + PORCENTAJE_CONSUMO_MAXIMO + '.' });
    max(campo.porcentajeConsumo, PORCENTAJE_CONSUMO_MAXIMO, { message: 'Va de 0 a ' + PORCENTAJE_CONSUMO_MAXIMO + '.' });
  }, { injector: this.injector });

  protected readonly errores = computed(() => this.store.erroresCorrida({ ...this.datos(), tallas: this.tallas().map((talla) => talla.trim()), tallaBase: this.tallas()[this.indiceBase()]?.trim() ?? '', equivalencias: [] }));
  protected readonly opcionesBase = computed(() => this.tallas().map((talla, indice) => ({ etiqueta: talla.trim() || 'Punto ' + (indice + 1) + ' sin talla', valor: indice })));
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
    this.auditoria.set(auditoriaDe(corrida));
    this.datos.set(this.sinEquivalencias(base));
    this.tallas.set([...base.tallas]);
    this.indiceBase.set(Math.max(0, base.tallas.indexOf(base.tallaBase)));
    this.equivalencias.set(base.equivalencias.map((item) => ({ ...item, valores: base.tallas.map((talla) => item.valores[talla] ?? '') })));
    this.erroresRango.set([]);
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
      valores: this.valoresPorDiferencia(nueva.diferencia),
    }]);
    this.nuevaEquivalencia.set({ codigo: '', descripcion: '', diferencia: null });
  }

  protected quitarEquivalencia(id: number): void {
    this.equivalencias.update((lista) => lista.filter((item) => item.id !== id));
  }

  protected fijarValor(id: number, indice: number, valor: string): void {
    this.equivalencias.update((lista) => lista.map((item) => (item.id === id ? { ...item, valores: item.valores.map((actual, posicion) => (posicion === indice ? valor : actual)) } : item)));
  }

  protected solicitarGenerar(): void {
    const errores = this.store.erroresRangoCorrida(this.datos());
    this.erroresRango.set(errores);
    if (errores.length) {
      return;
    }
    const nuevas = this.store.tallasDeRango(this.datos());
    if (!this.tallas().length || this.tallas().join('|') === nuevas.join('|')) {
      this.generar(nuevas);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Volver a generar las tallas?',
      mensaje: 'Se reemplazan las ' + this.tallas().length + ' tallas actuales por ' + nuevas.length + ' tallas de ' + nuevas[0] + ' a ' + nuevas[nuevas.length - 1] + '. Las equivalencias con diferencia se recalculan; las demás conservan el valor de las tallas que se repiten.',
      tipo: 'advertencia',
      textoAceptar: 'Generar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.generar(nuevas),
    });
  }

  protected fijarTalla(indice: number, valor: string): void {
    this.tallas.update((lista) => lista.map((talla, posicion) => (posicion === indice ? valor : talla)));
  }

  protected agregarPunto(): void {
    if (this.tallas().length >= PUNTOS_MAXIMOS_CORRIDA) {
      return;
    }
    this.tallas.update((lista) => [...lista, '']);
    this.equivalencias.update((lista) => lista.map((item) => ({ ...item, valores: [...item.valores, ''] })));
  }

  protected quitarPunto(indice: number): void {
    this.tallas.update((lista) => lista.filter((_, posicion) => posicion !== indice));
    this.equivalencias.update((lista) => lista.map((item) => ({ ...item, valores: item.valores.filter((_, posicion) => posicion !== indice) })));
    this.indiceBase.update((base) => (base > indice ? base - 1 : base === indice ? 0 : base));
  }

  private generar(nuevas: string[]): void {
    const anteriores = this.tallas();
    const base = anteriores[this.indiceBase()];
    this.tallas.set(nuevas);
    this.equivalencias.update((lista) => lista.map((item) => ({
      ...item,
      valores: item.diferencia === null
        ? nuevas.map((talla) => item.valores[anteriores.indexOf(talla)] ?? '')
        : this.valoresPorDiferencia(item.diferencia),
    })));
    this.indiceBase.set(nuevas.includes(base) ? nuevas.indexOf(base) : Math.floor(nuevas.length / 2));
  }

  private valoresPorDiferencia(diferencia: number | null): string[] {
    const valores = diferencia === null ? {} : this.store.valoresConDiferencia(this.tallas(), diferencia);
    return this.tallas().map((talla) => valores[talla] ?? '');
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
    const tallas = this.tallas().map((talla) => talla.trim());
    const corrida: ICorrida = {
      ...this.datos(),
      codigo: this.datos().codigo.trim().toUpperCase(),
      descripcion: this.datos().descripcion.trim(),
      tallas,
      tallaBase: tallas[this.indiceBase()],
      equivalencias: this.equivalencias().map((item) => ({
        ...item,
        valores: Object.fromEntries(tallas.map((talla, indice) => [talla, item.valores[indice]?.trim() ?? ''])),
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

  protected cambiarActivo(corrida: ICorrida): void {
    if (!corrida.activo) {
      this.aplicarActivo(corrida, true);
      return;
    }
    this.confirmacion.mostrar({
      titulo: '¿Desactivar corrida?',
      mensaje: 'La corrida ' + corrida.codigo + ' ya no se podrá elegir en modelos nuevos. Los modelos, hormas y materiales que ya la usan la conservan. Puedes volver a activarla cuando quieras.',
      tipo: 'advertencia',
      textoAceptar: 'Desactivar',
      textoCancelar: 'Cancelar',
      alConfirmar: () => this.aplicarActivo(corrida, false),
    });
  }

  private async aplicarActivo(corrida: ICorrida, activo: boolean): Promise<void> {
    try {
      await this.store.cambiarActivoCorrida(corrida.id!, activo);
      this.isla.exito(activo ? 'Corrida activada' : 'Corrida desactivada', corrida.codigo + ' · ' + corrida.descripcion);
    } catch (error: unknown) {
      this.isla.error('No se pudo ' + (activo ? 'activar' : 'desactivar') + ' la corrida', error instanceof Error ? error.message : undefined);
    }
  }

  private sinEquivalencias(corrida: ICorrida): DatosCorrida {
    const { equivalencias, tallas, tallaBase, ...datos } = sinAuditoria(corrida);
    return { ...datos };
  }
}

import { IOpcionSelector } from "@compartido/interfaces";

export enum TipoPersonaEnum {
    Fisica,
    Moral
}

export const TIPO_PERSONA: IOpcionSelector[] = [
    { etiqueta: 'Física', valor: TipoPersonaEnum.Fisica },
    { etiqueta: 'Moral', valor: TipoPersonaEnum.Moral }
];
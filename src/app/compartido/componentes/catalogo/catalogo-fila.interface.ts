import { FieldTree } from "@angular/forms/signals";

export interface IFilaCatalogo<T> {
    id: number;
    formulario: FieldTree<T>;
}

export interface IFilaVistaCatalogo<T> extends IFilaCatalogo<T> {
    esNueva: boolean;
}

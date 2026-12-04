export interface IPaginacion<T> {
    elementos: T[];
    numeroRegistros: number;
    paginaActual: number;
    tienePaginaAnterior: boolean;
    tienePaginaSiguiente: boolean;
    totalPaginas: number;
    totalRegistros: number;
}

export interface IDatosPaginacion {
    numeroRegistros: number;
    paginaActual: number;
    tienePaginaAnterior: boolean;
    tienePaginaSiguiente: boolean;
    totalPaginas: number;
    totalRegistros: number;
}
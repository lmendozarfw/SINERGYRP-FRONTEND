export interface IServicioApi<TEntidad> {
    crear(entidad: TEntidad): Promise<TEntidad>;
    actualizar(entidad: TEntidad): Promise<TEntidad>;
    obtener(id: number): Promise<TEntidad>;
    eliminar(id: number): Promise<void>;
    listar(): Promise<TEntidad[]>;
}
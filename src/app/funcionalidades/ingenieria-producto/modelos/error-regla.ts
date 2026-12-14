export class ErrorReglaIngenieria extends Error {
  constructor(mensaje: string, readonly detalles: string[] = []) {
    super(mensaje);
    this.name = 'ErrorReglaIngenieria';
  }
}

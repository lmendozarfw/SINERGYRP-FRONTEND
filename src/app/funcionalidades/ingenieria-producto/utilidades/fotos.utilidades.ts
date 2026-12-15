import { IFotoArchivo, INuevaFoto } from '../modelos/foto-archivo.interface';

export function fotoPrincipal(fotos: IFotoArchivo[]): IFotoArchivo | null {
  return fotos.find((foto) => foto.principal) ?? fotos[0] ?? null;
}

function conUnaPrincipal(fotos: IFotoArchivo[], idPrincipal: number | null): IFotoArchivo[] {
  const elegida = fotos.find((foto) => foto.id === idPrincipal) ?? fotos[0];
  return fotos.map((foto) => ({ ...foto, principal: foto === elegida }));
}

export function agregarFotos(fotos: IFotoArchivo[], nuevas: INuevaFoto[], primerId: number): IFotoArchivo[] {
  const agregadas = nuevas.map((foto, indice) => ({ ...foto, id: primerId + indice }));
  const todas = [...fotos, ...agregadas];
  const principal = agregadas.find((foto) => foto.principal) ?? fotos.find((foto) => foto.principal) ?? null;
  return conUnaPrincipal(todas, principal?.id ?? null);
}

export function quitarFoto(fotos: IFotoArchivo[], id: number): IFotoArchivo[] {
  const restantes = fotos.filter((foto) => foto.id !== id);
  return conUnaPrincipal(restantes, restantes.find((foto) => foto.principal)?.id ?? null);
}

export function marcarFotoPrincipal(fotos: IFotoArchivo[], id: number): IFotoArchivo[] {
  return conUnaPrincipal(fotos, id);
}

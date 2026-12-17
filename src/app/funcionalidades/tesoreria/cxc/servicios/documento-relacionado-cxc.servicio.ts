import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiServicio } from '@nucleo/servicios';
import {
  ICrearRelacionDocumentoCxc,
  IDocumentoRelacionadoCxcDetalle,
} from '../modelos/documento-relacionado-cxc.interface';

@Injectable({ providedIn: 'root' })
export class DocumentoRelacionadoCxcServicio {
  private readonly api = inject(ApiServicio);

  listar(idDocumentoOrigen: string): Promise<IDocumentoRelacionadoCxcDetalle[]> {
    return firstValueFrom(
      this.api.get<IDocumentoRelacionadoCxcDetalle[]>(`cxc/documentos/${idDocumentoOrigen}/relaciones`),
    );
  }

  crear(idDocumentoOrigen: string, datos: ICrearRelacionDocumentoCxc): Promise<IDocumentoRelacionadoCxcDetalle> {
    return firstValueFrom(
      this.api.post<IDocumentoRelacionadoCxcDetalle>(`cxc/documentos/${idDocumentoOrigen}/relaciones`, datos),
    );
  }

  eliminar(idDocumentoOrigen: string, idRelacion: string): Promise<void> {
    return firstValueFrom(this.api.delete<void>(`cxc/documentos/${idDocumentoOrigen}/relaciones/${idRelacion}`));
  }
}

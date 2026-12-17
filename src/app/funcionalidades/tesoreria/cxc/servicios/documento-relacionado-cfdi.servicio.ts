import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiServicio } from '@nucleo/servicios';
import {
  ICrearRelacionDocumentoCfdi,
  IDocumentoRelacionadoCfdiDetalle,
} from '../modelos/documento-relacionado-cfdi.interface';
import { ICfdiTimbrado } from '../modelos/cfdi-timbrado.interface';

export interface ISolicitudTimbradoCxc {
  idDocumento: string;
  relacionesCfdi?: ICrearRelacionDocumentoCfdi[];
}

@Injectable({ providedIn: 'root' })
export class DocumentoRelacionadoCfdiServicio {
  private readonly api = inject(ApiServicio);

  listar(idDocumentoOrigen: string): Promise<IDocumentoRelacionadoCfdiDetalle[]> {
    return firstValueFrom(
      this.api.get<IDocumentoRelacionadoCfdiDetalle[]>(`cxc/documentos/${idDocumentoOrigen}/relaciones-cfdi`),
    );
  }

  obtenerTimbrado(idDocumento: string): Promise<ICfdiTimbrado | null> {
    return firstValueFrom(this.api.get<ICfdiTimbrado | null>(`cxc/documentos/${idDocumento}/cfdi`));
  }

  timbrar(solicitud: ISolicitudTimbradoCxc): Promise<ICfdiTimbrado> {
    return firstValueFrom(this.api.post<ICfdiTimbrado>('cxc/documentos/timbrar', solicitud));
  }
}

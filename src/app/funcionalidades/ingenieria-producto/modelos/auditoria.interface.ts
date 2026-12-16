export interface IAuditoria {
  creadoPor: string;
  creadoEn: Date;
  modificadoPor: string | null;
  modificadoEn: Date | null;
}

export type IConAuditoria = Partial<IAuditoria>;

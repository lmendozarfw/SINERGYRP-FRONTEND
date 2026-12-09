import { HttpContext, HttpContextToken } from '@angular/common/http';

export const SILENCIAR_CARGA = new HttpContextToken<boolean>(() => false);

export const CONTEXTO_SIN_CARGA = new HttpContext().set(SILENCIAR_CARGA, true);

import { HttpContextToken } from '@angular/common/http';

export const SILENCIAR_ERRORES = new HttpContextToken<boolean>(() => false);

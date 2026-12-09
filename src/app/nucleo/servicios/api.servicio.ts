import { Injectable } from '@angular/core';
import { HttpClient, HttpContext, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@entornos/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiServicio {

  constructor(private http: HttpClient) {}

  get<T>(url: string, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.get<T>(`${environment.apiUrl}/${url}`, { params: parametrosHttp, context: contexto });
  }

  post<T>(url: string, body?: any, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.post<T>(`${environment.apiUrl}/${url}`, body, { params: parametrosHttp, context: contexto });
  }

  patch<T>(url: string, body: any, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.patch<T>(`${environment.apiUrl}/${url}`, body, { params: parametrosHttp, context: contexto });
  }

  put<T>(url: string, body: any, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.put<T>(`${environment.apiUrl}/${url}`, body, { params: parametrosHttp, context: contexto });
  }

  delete<T>(url: string, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.delete<T>(`${environment.apiUrl}/${url}`, { params: parametrosHttp, context: contexto });
  }

  upload<T>(url: string, formData: FormData, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<T> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.post<T>(`${environment.apiUrl}/${url}`, formData, { params: parametrosHttp, context: contexto });
  }

  download(url: string, parametros?: Record<string, string | number | boolean>, contexto?: HttpContext): Observable<HttpResponse<Blob>> {
    const parametrosHttp = this.hacerParametrosHttp(parametros);
    return this.http.get(`${environment.apiUrl}/${url}`, { params: parametrosHttp, context: contexto, observe: 'response', responseType: 'blob' });
  }

  private hacerParametrosHttp(parametros?: Record<string, string | number | boolean>): HttpParams {
        let parametrosHttp = new HttpParams();
        if (parametros) {
            Object.entries(parametros).forEach(([key, value]) => {
                parametrosHttp = parametrosHttp.append(key, String(value));
            })
        }
        return parametrosHttp;
  }
}

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Producto, ProductoRequest } from './modelos';

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/productos`;

  listar(categoriaId: number | null): Observable<Producto[]> {
    const params = categoriaId === null
      ? new HttpParams()
      : new HttpParams().set('categoriaId', categoriaId);
    return this.http.get<Producto[]>(this.url, { params });
  }

  obtener(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.url}/${id}`);
  }

  registrar(datos: ProductoRequest): Observable<Producto> {
    return this.http.post<Producto>(this.url, datos);
  }

  editar(id: number, datos: ProductoRequest): Observable<Producto> {
    return this.http.put<Producto>(`${this.url}/${id}`, datos);
  }
}

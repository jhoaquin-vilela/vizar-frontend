import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Montura {
  id?: number;
  codigo: string;
  marca: string;
  modelo: string;
  color?: string;
  material?: string;
  genero?: string;
  precioVenta: number;
  stock: number;
  stockMinimo?: number;
  activo?: boolean;
}


@Injectable({
  providedIn: 'root'
})
export class MonturaService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/monturas`;

  listar(q?: string): Observable<Montura[]> {
    let params = new HttpParams();
    if (q && q.trim()) {
      params = params.set('q', q.trim());
    }
    return this.http.get<Montura[]>(this.apiUrl, { params });
  }

  obtenerPorId(id: number): Observable<Montura> {
    return this.http.get<Montura>(`${this.apiUrl}/${id}`);
  }

  crear(montura: Montura): Observable<Montura> {
    return this.http.post<Montura>(this.apiUrl, montura);
  }

  actualizar(id: number, montura: Montura): Observable<Montura> {
    return this.http.put<Montura>(`${this.apiUrl}/${id}`, montura);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

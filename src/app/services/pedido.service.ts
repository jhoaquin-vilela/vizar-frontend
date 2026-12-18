import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente } from './cliente.service';
import { Montura } from './montura.service';
import { environment } from '../../environments/environment';

export interface Pedido {
  id?: number;
  codigoOrden?: string;
  cliente?: Cliente;
  montura?: Montura;
  dip?: string;
  tipoLuna?: string;
  precioLunas?: number;
  total?: number;
  adelanto?: number;
  saldo?: number;
  estado?: string;
  fechaRegistro?: string;
  fechaEntregaEstimada?: string;
  observaciones?: string;
}


export interface PedidoRequest {
  clienteId: number;
  monturaId: number;
  cantidad: number;
  tipoLuna: string;
  precioLunas: number;
  dip: string;
  adelanto: number;
  estado: string;
  fechaEntrega?: string;
  observaciones?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/pedidos`;

  listar(estado?: string): Observable<Pedido[]> {
    let params = new HttpParams();
    if (estado && estado.trim()) {
      params = params.set('estado', estado.trim());
    }
    return this.http.get<Pedido[]>(this.apiUrl, { params });
  }

  obtenerPorId(id: number): Observable<Pedido> {
    return this.http.get<Pedido>(`${this.apiUrl}/${id}`);
  }

  crear(pedido: PedidoRequest): Observable<Pedido> {
    return this.http.post<Pedido>(this.apiUrl, pedido);
  }

    actualizarEstado(id: number, estado: string): Observable<Pedido> {
    const params = new HttpParams().set('estado', estado);
    return this.http.patch<Pedido>(`${this.apiUrl}/${id}/estado`, null, { params });
  }


  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}

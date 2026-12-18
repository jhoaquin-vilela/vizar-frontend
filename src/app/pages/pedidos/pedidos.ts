import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Pedido, PedidoRequest, PedidoService } from '../../services/pedido.service';
import { Cliente, ClienteService } from '../../services/cliente.service';
import { Montura, MonturaService } from '../../services/montura.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.css'
})
export class Pedidos implements OnInit {
  private pedidoService = inject(PedidoService);
  private clienteService = inject(ClienteService);
  private monturaService = inject(MonturaService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  pedidos: Pedido[] = [];
  clientes: Cliente[] = [];
  monturas: Montura[] = [];
  busqueda = '';
  pedidoSeleccionado: Pedido | null = null;


  filtroEstado = '';
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';

  usuarioNombre = '';
  mostrarFormulario = false;

  form: PedidoRequest = this.nuevoPedido();

  ngOnInit(): void {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }
    this.usuarioNombre = usuario.nombreCompleto || usuario.username;
    this.cargarCatalogos();
    this.cargarPedidos();
  }

    private nuevoPedido(): PedidoRequest {
    return {
      clienteId: 0,
      monturaId: 0,
      cantidad: 1,
      tipoLuna: '',
      precioLunas: 0,
      dip: '',
      adelanto: 0,
      estado: 'PENDIENTE',
      fechaEntrega: '',
      observaciones: ''
    };
  }


  cargarCatalogos(): void {
    this.clienteService.listar().subscribe({
      next: (data) => {
        this.clientes = data;
        this.cdr.detectChanges();
      }
    });
    this.monturaService.listar().subscribe({
      next: (data) => {
        this.monturas = data;
        this.cdr.detectChanges();
      }
    });
  }

  cargarPedidos(): void {
    this.cargando = true;
    this.errorMensaje = '';
    this.pedidoService.listar(this.filtroEstado).subscribe({
      next: (data: Pedido[]) => {
        this.pedidos = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.errorMensaje = err.error?.mensaje || 'No se pudieron cargar los pedidos.';
        this.cdr.detectChanges();
      }
    });
  }

  limpiarFiltro(): void {
    this.busqueda = '';
    this.filtroEstado = '';
    this.cargarPedidos();
  }

  abrirNuevo(): void {
    this.form = this.nuevoPedido();
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.mostrarFormulario = true;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.form = this.nuevoPedido();
  }

    get totalEstimado(): number {
    const montura = this.monturas.find((m) => m.id === Number(this.form.monturaId));
    const precioMontura = montura ? montura.precioVenta * (Number(this.form.cantidad) || 0) : 0;
    return precioMontura + (Number(this.form.precioLunas) || 0);
  }


  get saldoEstimado(): number {
    return Math.max(0, this.totalEstimado - (Number(this.form.adelanto) || 0));
  }

    guardar(): void {
    this.errorMensaje = '';
    this.exitoMensaje = '';

    if (!this.form.clienteId || !this.form.monturaId) {
      this.errorMensaje = 'Selecciona un cliente y una montura.';
      return;
    }

    const payload: PedidoRequest = {
      ...this.form,
      clienteId: Number(this.form.clienteId),
      monturaId: Number(this.form.monturaId),
      cantidad: Number(this.form.cantidad),
      precioLunas: Number(this.form.precioLunas) || 0,
      adelanto: Number(this.form.adelanto) || 0
    };

    this.pedidoService.crear(payload).subscribe({
      next: () => {
        this.exitoMensaje = 'Pedido registrado correctamente.';
        this.mostrarFormulario = false;
        this.form = this.nuevoPedido();
        this.cargarPedidos();
        this.cargarCatalogos();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        if (err.error?.mensaje) {
          this.errorMensaje = err.error.mensaje;
        } else if (err.error && typeof err.error === 'object') {
          this.errorMensaje = Object.values(err.error).join(' | ');
        } else {
          this.errorMensaje = 'Error al registrar el pedido.';
        }
        this.cdr.detectChanges();
      }
    });

  }

  cambiarEstado(pedido: Pedido, nuevoEstado: string): void {
    if (!pedido.id) return;
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.pedidoService.actualizarEstado(pedido.id, nuevoEstado).subscribe({
      next: () => {
        this.exitoMensaje = 'Estado del pedido actualizado.';
        this.cargarPedidos();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'No se pudo actualizar el estado.';
        this.cdr.detectChanges();
      }
    });
  }

    eliminar(pedido: Pedido): void {
    if (!pedido.id) return;
    const confirmar = confirm(`¿Eliminar el pedido ${pedido.codigoOrden || '#' + pedido.id}?`);
    if (!confirmar) return;

    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.pedidoService.eliminar(pedido.id).subscribe({
      next: () => {
        this.exitoMensaje = 'Pedido eliminado.';
        this.cargarPedidos();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'No se pudo eliminar el pedido.';
        this.cdr.detectChanges();
      }
    });
  }

    claseBadgeEstado(estado?: string): string {
    switch (estado) {
      case 'ENTREGADO':
      case 'LISTO_ENTREGA':
        return 'badge-soft-success';
      case 'CANCELADO':
        return 'badge-soft-danger';
      default:
        return 'badge bg-light text-dark border rounded-pill px-3 py-2 fw-semibold';
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }

    get pedidosEnCurso(): number {
    return this.pedidos.filter(
      (p) => p.estado === 'PENDIENTE' || p.estado === 'EN_LABORATORIO'
    ).length;
  }

  get listosParaEntrega(): number {
    return this.pedidos.filter((p) => p.estado === 'LISTO_ENTREGA').length;
  }

  get saldoPorCobrar(): number {
    return this.pedidos
      .filter((p) => p.estado !== 'CANCELADO')
      .reduce((acc, p) => acc + (Number(p.saldo) || 0), 0);
  }

    verDetalle(pedido: Pedido): void {
    this.pedidoSeleccionado = pedido;
  }

  cerrarDetalle(): void {
    this.pedidoSeleccionado = null;
  }

  imprimirComprobante(): void {
    window.print();
  }
    get pedidosFiltrados(): Pedido[] {
    const termino = this.busqueda.trim().toLowerCase();
    if (!termino) {
      return this.pedidos;
    }

    return this.pedidos.filter((p) => {
      const codigo = (p.codigoOrden || `#${p.id ?? ''}`).toLowerCase();
      const dni = (p.cliente?.dni || '').toLowerCase();
      const nombreCompleto = `${p.cliente?.nombres || ''} ${p.cliente?.apellidos || ''}`.toLowerCase();

      return (
        codigo.includes(termino) ||
        dni.includes(termino) ||
        nombreCompleto.includes(termino)
      );
    });
  }

}

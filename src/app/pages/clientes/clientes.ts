import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Cliente, ClienteService } from '../../services/cliente.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  private clienteService = inject(ClienteService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  clientes: Cliente[] = [];
  busqueda = '';
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';

  usuarioNombre = '';
  editandoId: number | null = null;
  mostrarFormulario = false;

  form: Cliente = this.nuevoCliente();

  ngOnInit(): void {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }
    this.usuarioNombre = usuario.nombreCompleto || usuario.username;
    this.cargarClientes();
  }

  private nuevoCliente(): Cliente {
    return {
      nombres: '',
      apellidos: '',
      dni: '',
      telefono: '',
      correo: '',
      direccion: ''
    };
  }

  cargarClientes(): void {
    this.cargando = true;
    this.errorMensaje = '';
    this.clienteService.listar(this.busqueda).subscribe({
      next: (data: Cliente[]) => {
        this.clientes = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.errorMensaje = err.error?.mensaje || 'No se pudieron cargar los clientes.';
        this.cdr.detectChanges();
      }
    });
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.cargarClientes();
  }

  abrirNuevo(): void {
    this.editandoId = null;
    this.form = this.nuevoCliente();
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.mostrarFormulario = true;
  }

  editar(cliente: Cliente): void {
    this.editandoId = cliente.id ?? null;
    this.form = { ...cliente };
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.mostrarFormulario = true;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editandoId = null;
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.form = this.nuevoCliente();
  }

  guardar(): void {
    this.errorMensaje = '';
    this.exitoMensaje = '';

    const operacion = this.editandoId
      ? this.clienteService.actualizar(this.editandoId, this.form)
      : this.clienteService.crear(this.form);

    operacion.subscribe({
      next: () => {
        this.exitoMensaje = this.editandoId
          ? 'Cliente actualizado correctamente.'
          : 'Cliente registrado correctamente.';
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.form = this.nuevoCliente();
        this.cargarClientes();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'Error al guardar el cliente.';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(cliente: Cliente): void {
    if (!cliente.id) return;
    const confirmar = confirm(`¿Eliminar al cliente ${cliente.nombres} ${cliente.apellidos}?`);
    if (!confirmar) return;

    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.clienteService.eliminar(cliente.id).subscribe({
      next: () => {
        this.exitoMensaje = 'Cliente eliminado.';
        this.cargarClientes();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'No se pudo eliminar el cliente.';
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}

import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Montura, MonturaService } from '../../services/montura.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-monturas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './monturas.html',
  styleUrl: './monturas.css'
})
export class Monturas implements OnInit {
  private monturaService = inject(MonturaService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  monturas: Montura[] = [];
  busqueda = '';
  cargando = false;
  errorMensaje = '';
  exitoMensaje = '';

  usuarioNombre = '';
  editandoId: number | null = null;
  mostrarFormulario = false;

  form: Montura = this.nuevaMontura();

  ngOnInit(): void {
    const usuario = this.authService.obtenerUsuario();
    if (!usuario) {
      this.router.navigate(['/login']);
      return;
    }
    this.usuarioNombre = usuario.nombreCompleto || usuario.username;
    this.cargarMonturas();
  }

  private nuevaMontura(): Montura {
    return {
      codigo: '',
      marca: '',
      modelo: '',
      color: '',
      material: '',
      genero: 'Unisex',
      precioVenta: 0,
      stock: 0,
      stockMinimo: 2,
      activo: true
    };
  }

  cargarMonturas(): void {
    this.cargando = true;
    this.errorMensaje = '';
    this.monturaService.listar(this.busqueda).subscribe({
      next: (data: Montura[]) => {
        this.monturas = data;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.errorMensaje = err.error?.mensaje || 'No se pudieron cargar las monturas.';
        this.cdr.detectChanges();
      }
    });
  }

  limpiarBusqueda(): void {
    this.busqueda = '';
    this.cargarMonturas();
  }

  abrirNuevo(): void {
    this.editandoId = null;
    this.form = this.nuevaMontura();
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.mostrarFormulario = true;
  }

  editar(montura: Montura): void {
    this.editandoId = montura.id ?? null;
    this.form = { ...montura };
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.mostrarFormulario = true;
  }

  cancelar(): void {
    this.mostrarFormulario = false;
    this.editandoId = null;
    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.form = this.nuevaMontura();
  }

  guardar(): void {
    this.errorMensaje = '';
    this.exitoMensaje = '';

    const operacion = this.editandoId
      ? this.monturaService.actualizar(this.editandoId, this.form)
      : this.monturaService.crear(this.form);

    operacion.subscribe({
      next: () => {
        this.exitoMensaje = this.editandoId
          ? 'Montura actualizada correctamente.'
          : 'Montura registrada correctamente.';
        this.mostrarFormulario = false;
        this.editandoId = null;
        this.form = this.nuevaMontura();
        this.cargarMonturas();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'Error al guardar la montura.';
        this.cdr.detectChanges();
      }
    });
  }

  eliminar(montura: Montura): void {
    if (!montura.id) return;
    const confirmar = confirm(`¿Eliminar la montura ${montura.marca} ${montura.modelo}?`);
    if (!confirmar) return;

    this.errorMensaje = '';
    this.exitoMensaje = '';
    this.monturaService.eliminar(montura.id).subscribe({
      next: () => {
        this.exitoMensaje = 'Montura eliminada.';
        this.cargarMonturas();
        this.cdr.detectChanges();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMensaje = err.error?.mensaje || 'No se pudo eliminar la montura.';
        this.cdr.detectChanges();
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }

    get totalModelos(): number {
    return this.monturas.length;
  }

  get unidadesTotales(): number {
    return this.monturas.reduce((acc, m) => acc + (Number(m.stock) || 0), 0);
  }

  get stockBajo(): number {
    return this.monturas.filter((m) => m.stock <= (m.stockMinimo ?? 0)).length;
  }

}

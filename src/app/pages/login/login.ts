import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private authService = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  errorMensaje = '';
  cargando = false;

    iniciarSesion(): void {
    this.errorMensaje = '';
    if (!this.username.trim() || !this.password.trim()) {
      this.errorMensaje = 'Ingresa tu usuario y contraseña.';
      return;
    }

    this.cargando = true;
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/monturas']);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando = false;
        this.errorMensaje =
          err.error?.mensaje || 'No se pudo conectar con el servidor.';
      }
    });
  }

}

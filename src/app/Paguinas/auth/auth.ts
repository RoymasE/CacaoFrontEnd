import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Api, API_BASE } from '../../Servicios/api';
import { AuthService } from '../../Servicios/auth.service';

@Component({
  selector: 'app-auth',
  standalone: false,
  templateUrl: './auth.html',
  styleUrl: './auth.css',
})
export class Auth {
  username = '';
  password = '';
  nombre = '';
  apellido = '';
  email = '';
  register = false;
  busy = false;
  error = '';
  notice = '';
  showPassword = false;

  constructor(
    private api: Api,
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  toggleMode(): void {
    this.register = !this.register;
    this.error = '';
    this.notice = '';
  }

  submit(): void {
    if (this.busy) return;
    if (!this.username.trim() || !this.password) {
      this.error = 'Ingresa tu usuario y contraseña.';
      return;
    }
    if (this.register && (!this.nombre.trim() || !this.apellido.trim() || !this.email.trim())) {
      this.error = 'Completa nombre, apellido y correo electrónico para registrarte.';
      return;
    }

    this.busy = true;
    this.error = '';
    this.notice = '';

    const request = this.register
      ? this.api.post('/auth/register', {
          username: this.username.trim(),
          password: this.password,
          nombre: this.nombre.trim(),
          apellido: this.apellido.trim(),
          email: this.email.trim(),
          rol: 'VENDEDOR',
        })
      : this.api.login(this.username.trim(), this.password);

    request.subscribe({
      next: (result: any) => {
        if (this.register) {
          this.register = false;
          this.password = '';
          this.nombre = '';
          this.apellido = '';
          this.email = '';
          this.error = '';
          this.notice = 'Cuenta de ventas creada correctamente. Ahora inicia sesión con tus credenciales.';
          this.busy = false;
          return;
        }
        this.auth.setSession(result);
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/');
      },
      error: (e: HttpErrorResponse) => {
        if (e.status === 0) {
          this.error = `No se pudo conectar con el servidor (${API_BASE}).`;
        } else if (e.error?.details) {
          this.error = Object.values(e.error.details).join(' · ');
        } else {
          this.error = e.error?.message || `Error al procesar la solicitud (${e.status}).`;
        }
        this.busy = false;
      },
    });
  }
}

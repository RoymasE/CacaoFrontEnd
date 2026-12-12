import { ChangeDetectorRef, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { ServicioCust } from '../../Servicios/serviciocust';

@Component({
  selector: 'app-reguistros',
  standalone: false,
  templateUrl: './reguistros.html',
  styleUrl: './reguistros.css',
})
export class Reguistros {
  username = '';
  password = '';
  error = '';
  cargando = false;

  constructor(
    private readonly api: ServicioCust,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ingresar(): void {
    this.error = '';
    this.cargando = true;
    this.api.login(this.username.trim(), this.password).subscribe({
      next: (respuesta) => {
        this.api.guardarSesion(respuesta);
        this.router.navigate(['/panel']);
      },
      error: (error: HttpErrorResponse) => {
        if (error.status === 0) {
          this.error = 'No se pudo conectar con el backend en http://localhost:8080.';
        } else if (error.status === 401 || error.error?.message === 'Bad credentials') {
          this.error = 'Usuario o contraseña incorrectos. Usa una cuenta que exista en la base de datos.';
        } else {
          this.error = `No se pudo iniciar sesión (error ${error.status}). ${error.error?.message ?? 'Verifica los datos ingresados.'}`;
        }
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}

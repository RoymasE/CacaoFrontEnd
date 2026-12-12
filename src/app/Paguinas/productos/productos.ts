import { ChangeDetectorRef, Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { Cliente } from '../../modelos/customers';
import { ServicioCust } from '../../Servicios/serviciocust';

@Component({
  selector: 'app-productos',
  standalone: false,
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos {
  clientes: Cliente[] = [];
  cargando = false;
  error = '';
  mensaje = '';
  editandoId: number | null = null;
  formulario = { nombreEmpresa: '', paisDestino: '', personaContacto: '', email: '', telefono: '', direccionFiscal: '' };

  constructor(
    private readonly api: ServicioCust,
    private readonly router: Router,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    if (!this.api.obtenerToken()) {
      this.router.navigate(['/acceso']);
      return;
    }
    this.cargar();
  }

  cargar(): void {
    this.cargando = true;
    this.api.listarClientes().subscribe({
      next: (clientes) => {
        this.clientes = clientes;
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        if (error.status === 401 || error.status === 403) {
          this.api.cerrarSesion();
          this.router.navigate(['/acceso']);
          this.changeDetector.markForCheck();
          return;
        }
        this.error = error.status === 0
          ? 'No se pudo conectar con el backend en http://localhost:8080.'
          : `El backend respondió con error ${error.status}. ${error.error?.message ?? 'Revisa la consola del backend.'}`;
        this.changeDetector.markForCheck();
      },
    });
  }

  registrar(): void {
    this.error = ''; this.mensaje = '';
    const request = this.editandoId
      ? this.api.actualizarCliente(this.editandoId, this.formulario)
      : this.api.crearCliente(this.formulario);
    request.subscribe({
      next: () => {
        this.formulario = { nombreEmpresa: '', paisDestino: '', personaContacto: '', email: '', telefono: '', direccionFiscal: '' };
        this.mensaje = this.editandoId ? 'Cliente actualizado correctamente.' : 'Cliente registrado correctamente.';
        this.editandoId = null;
        this.changeDetector.markForCheck();
        this.cargar();
      },
      error: () => {
        this.error = 'No se pudo registrar. Revisa que el correo no esté ya registrado.';
        this.changeDetector.markForCheck();
      },
    });
  }

  editar(cliente: Cliente): void {
    this.editandoId = cliente.id;
    this.formulario = {
      nombreEmpresa: cliente.nombreEmpresa,
      paisDestino: cliente.paisDestino,
      personaContacto: cliente.personaContacto ?? '',
      email: cliente.email,
      telefono: cliente.telefono ?? '',
      direccionFiscal: cliente.direccionFiscal ?? '',
    };
    this.error = '';
    this.mensaje = '';
  }

  cancelarEdicion(): void {
    this.editandoId = null;
    this.formulario = { nombreEmpresa: '', paisDestino: '', personaContacto: '', email: '', telefono: '', direccionFiscal: '' };
  }

  cambiarEstado(cliente: Cliente): void {
    this.api.cambiarEstado(cliente.id, !cliente.activo).subscribe({
      next: () => {
        cliente.activo = !cliente.activo;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'No se pudo actualizar el estado del cliente.';
        this.changeDetector.markForCheck();
      },
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Customer } from '../../modelos/customers';
import { ServicioCust } from '../../Servicios/serviciocust';
import { AuthService } from '../../Servicios/auth.service';
import { canWritePage } from '../../Servicios/roles';

@Component({
  selector: 'app-reguistros',
  standalone: false,
  templateUrl: './reguistros.html',
  styleUrl: './reguistros.css',
})
export class Reguistros implements OnInit {
  customers: Customer[] = [];
  draft: Customer = this.vacio();
  cargando = true;
  guardando = false;
  togglingId: number | null = null;
  editingId: number | null = null;
  error = '';
  notice = '';
  query = '';

  constructor(private api: ServicioCust, private auth: AuthService) {}

  get canWrite(): boolean {
    return canWritePage('clientes', this.auth.role);
  }

  ngOnInit(): void {
    this.recargar();
  }

  get filtrados(): Customer[] {
    const q = this.query.trim().toLocaleLowerCase();
    return this.customers.filter(
      c =>
        !q ||
        `${c.nombreEmpresa || ''} ${c.email || ''} ${c.paisDestino || ''} ${c.personaContacto || ''}`
          .toLocaleLowerCase()
          .includes(q)
    );
  }

  guardar(): void {
    if (!this.canWrite || this.guardando) return;
    this.error = '';
    this.notice = '';
    this.guardando = true;

    const payload: Customer = {
      nombreEmpresa: (this.draft.nombreEmpresa || '').trim(),
      paisDestino: (this.draft.paisDestino || '').trim(),
      personaContacto: (this.draft.personaContacto || '').trim(),
      email: (this.draft.email || '').trim(),
      telefono: (this.draft.telefono || '').trim(),
      direccionFiscal: (this.draft.direccionFiscal || '').trim(),
    };
    if (this.editingId !== null && this.draft.activo !== undefined) {
      payload.activo = this.draft.activo;
    }

    const request =
      this.editingId === null
        ? this.api.crear(payload)
        : this.api.actualizar(this.editingId, payload);

    request.subscribe({
      next: () => {
        this.notice =
          this.editingId === null
            ? 'Cliente agregado correctamente.'
            : 'Cambios del cliente guardados correctamente.';
        this.cancelar();
        this.recargar(false);
      },
      error: e => {
        this.error = this.mensajeError(e);
        this.guardando = false;
      },
    });
  }

  editar(customer: Customer): void {
    if (customer.id === undefined) return;
    this.editingId = customer.id;
    this.draft = {
      nombreEmpresa: customer.nombreEmpresa || '',
      paisDestino: customer.paisDestino || '',
      personaContacto: customer.personaContacto || '',
      email: customer.email || '',
      telefono: customer.telefono || '',
      direccionFiscal: customer.direccionFiscal || '',
      activo: customer.activo,
    };
    this.error = '';
    this.notice = '';
  }

  eliminar(customer: Customer): void {
    if (
      customer.id === undefined ||
      this.togglingId !== null ||
      !confirm(`¿${customer.activo === false ? 'Activar' : 'Desactivar'} a ${customer.nombreEmpresa}?`)
    ) {
      return;
    }
    this.togglingId = customer.id;
    this.error = '';
    this.notice = '';
    this.api.estado(customer.id, customer.activo === false).subscribe({
      next: () => {
        this.notice = customer.activo === false ? 'Cliente activado correctamente.' : 'Cliente desactivado correctamente.';
        this.togglingId = null;
        this.recargar(false);
      },
      error: e => {
        this.error = this.mensajeError(e);
        this.togglingId = null;
      },
    });
  }

  cancelar(): void {
    this.editingId = null;
    this.draft = this.vacio();
    this.guardando = false;
  }

  recargar(showLoading = true): void {
    if (showLoading) this.cargando = true;
    this.error = '';
    this.api.listar().subscribe({
      next: data => {
        this.customers = data;
        this.cargando = false;
      },
      error: e => {
        this.error = this.mensajeError(e);
        this.cargando = false;
        this.guardando = false;
      },
    });
  }

  private vacio(): Customer {
    return {
      nombreEmpresa: '',
      paisDestino: '',
      personaContacto: '',
      email: '',
      telefono: '',
      direccionFiscal: '',
    };
  }

  private mensajeError(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'No se pudo conectar con el backend. Revisa que esté activo y que permita solicitudes desde Angular.';
    }
    if (error.error?.details) {
      return Object.values(error.error.details).join(' · ');
    }
    return error.error?.detail ?? error.error?.message ?? `El backend respondió con el estado ${error.status}.`;
  }
}

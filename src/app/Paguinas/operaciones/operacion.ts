import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ServicioCust } from '../../Servicios/serviciocust';
import { AppRole, canWritePage, PageKey } from '../../Servicios/roles';
import { OperacionConfig, OPERACIONES } from './operaciones-config';

type Row = {
  id?: number;
  estado?: string;
  estadoPedido?: string;
  activo?: boolean;
  [key: string]: any;
};

@Component({
  selector: 'app-operacion',
  standalone: false,
  templateUrl: './operacion.html',
  styleUrl: './operacion.css',
})
export class Operacion implements OnInit {
  page!: PageKey;
  config!: OperacionConfig;
  rows: Row[] = [];
  formulario: Row = {};
  error = '';
  mensaje = '';
  cargando = false;
  guardando = false;
  editingId: number | null = null;
  loteCompletarId: number | null = null;
  opcionesRelacion: Record<string, Row[]> = {};
  cargandoOpciones: Record<string, boolean> = {};
  errorOpciones: Record<string, string> = {};
  lotesDisponibles: Row[] = [];

  get puedeEscribir(): boolean { return canWritePage(this.page, this.api.rol()); }

  constructor(
    private readonly route: ActivatedRoute,
    public readonly api: ServicioCust,
    private readonly changeDetector: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.page = this.route.snapshot.data['page'] as PageKey;
    const config = OPERACIONES[this.page];
    if (!config) return;
    this.config = config;
    this.reiniciarFormulario();
    this.cargarOpcionesRelacion();
    this.cargar();
  }

  etiquetaOpcion(field: { optionLabelKeys?: string[] }, option: Row): string {
    return (field.optionLabelKeys ?? ['id'])
      .map(key => key.split('.').reduce<any>((value, part) => value?.[part], option))
      .filter(value => value !== null && value !== undefined && value !== '')
      .map(value => typeof value === 'number' ? `${value}` : `${value}`.replaceAll('_', ' '))
      .join(' · ');
  }

  private cargarOpcionesRelacion(): void {
    const fields = (this.config.fields ?? []).filter(field => field.optionsPath);
    const paths = [...new Set(fields.map(field => field.optionsPath!))];
    for (const path of paths) {
      const matchingFields = fields.filter(field => field.optionsPath === path);
      for (const field of matchingFields) this.cargandoOpciones[field.key] = true;
      this.api.get<Row[]>(path).subscribe({
        next: (rows) => {
          const options = Array.isArray(rows) ? rows : [];
          for (const field of matchingFields) {
            this.opcionesRelacion[field.key] = options;
            this.cargandoOpciones[field.key] = false;
          }
          if (path === '/cosecha/lotes') this.lotesDisponibles = options;
          this.changeDetector.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          for (const field of matchingFields) {
            this.cargandoOpciones[field.key] = false;
            this.errorOpciones[field.key] = error.status === 0
              ? 'No se pudo conectar con el backend.'
              : 'No se pudieron cargar las opciones.';
          }
          this.changeDetector.markForCheck();
        },
      });
    }
  }

  cargar(): void {
    if (!this.config) return;
    this.cargando = true;
    this.error = '';
    const path = this.config.listPathByRole?.[this.api.rol() as AppRole] ?? this.config.listPath;
    this.api.get<unknown>(path).subscribe({
      next: (resultado) => {
        this.rows = Array.isArray(resultado) ? resultado : resultado ? [resultado as Row] : [];
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error = error.status === 0
          ? 'No se pudo conectar con el backend. Confirma que Spring Boot esté activo.'
          : `El backend respondió con error ${error.status}. ${error.error?.message ?? 'No se pudieron cargar los datos.'}`;
        this.changeDetector.markForCheck();
      },
    });
  }

  guardar(): void {
    if (!this.config?.createPath || !this.config.fields?.length) return;
    this.error = '';
    this.mensaje = '';
    this.guardando = true;
    const payload = this.crearPayload();
    const request = this.editingId && this.config.updatePath
      ? this.api.put<unknown>(`${this.config.updatePath}/${this.editingId}`, payload)
      : this.api.post<unknown>(this.config.createPath, payload);
    request.subscribe({
      next: () => {
        this.guardando = false;
        this.mensaje = this.editingId ? 'Cambios guardados correctamente.' : 'Registro guardado correctamente.';
        this.editingId = null;
        this.reiniciarFormulario();
        this.changeDetector.markForCheck();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        this.error = error.status === 0
          ? 'No se pudo conectar con el backend.'
          : `No se pudo guardar (error ${error.status}). ${error.error?.message ?? 'Revisa los datos del formulario.'}`;
        this.changeDetector.markForCheck();
      },
    });
  }

  editarRegistro(row: Row): void {
    if (!this.config?.fields || !row.id) return;
    this.editingId = row.id;
    this.formulario = {};
    for (const field of this.config.fields) {
      this.formulario[field.key] = field.key === 'password' ? '' : (row[field.key] ?? '');
    }
    this.mensaje = '';
    this.error = '';
  }

  cancelarEdicion(): void {
    this.editingId = null;
    this.reiniciarFormulario();
  }

  campoRequerido(fieldKey: string): boolean {
    if (fieldKey === 'password' && this.editingId) return false;
    return !!this.config.fields?.find(field => field.key === fieldKey)?.required;
  }

  completarFermentacion(): void {
    if (!this.loteCompletarId) return;
    this.api.post(`/fermentacion/completar/${this.loteCompletarId}`, null).subscribe({
      next: () => {
        this.mensaje = 'Fermentación completada. El lote puede continuar a secado.';
        this.error = '';
        this.changeDetector.markForCheck();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.error?.message ?? 'No se pudo completar la fermentación. Verifica que tenga al menos 4 días de control.';
        this.changeDetector.markForCheck();
      },
    });
  }

  ejecutarAccion(row: Row): void {
    if (!row.id || !this.config?.rowAction) return;
    let path = '';
    if (this.config.rowAction === 'confirmar-pedido') path = `/pedidos/${row.id}/confirmar`;
    if (this.config.rowAction === 'estado-cajon') {
      if (row.estado !== 'DISPONIBLE' && row.estado !== 'MANTENIMIENTO') return;
      const estado = row.estado === 'MANTENIMIENTO' ? 'DISPONIBLE' : 'MANTENIMIENTO';
      path = `/cajones/${row.id}/estado?estado=${estado}`;
    }
    if (this.config.rowAction === 'estado-proveedor') path = `/proveedores/${row.id}/estado?activo=${!row.activo}`;
    if (this.config.rowAction === 'estado-usuario') path = `/usuarios/${row.id}/estado?activo=${!row.activo}`;
    if (this.config.rowAction === 'estado-empleado') path = `/empleados/${row.id}/estado?activo=${!row.activo}`;
    if (!path) return;

    const request = this.config.rowAction === 'confirmar-pedido'
      ? this.api.post<unknown>(path, null)
      : this.api.patch<unknown>(path);
    request.subscribe({
      next: () => {
        this.mensaje = 'Acción completada correctamente.';
        this.error = '';
        this.changeDetector.markForCheck();
        this.cargar();
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.error?.message ?? `No se pudo completar la acción (error ${error.status}).`;
        this.changeDetector.markForCheck();
      },
    });
  }

  cancelarPedido(row: Row): void {
    if (!row.id) return;
    this.api.post(`/pedidos/${row.id}/cancelar`, null).subscribe({
      next: () => { this.mensaje = 'Pedido cancelado; la reserva de stock fue liberada.'; this.error = ''; this.cargar(); this.changeDetector.markForCheck(); },
      error: (error: HttpErrorResponse) => { this.error = error.error?.message ?? 'No se pudo cancelar el pedido.'; this.changeDetector.markForCheck(); },
    });
  }

  exportarPdf(): void {
    const columns = this.config.columns;
    this.api.imprimirComoPdf(this.config.title, columns.map(col => col.label), this.rows.map(row => columns.map(col => String(row[col.key] ?? ''))));
  }

  private crearPayload(): Row {
    const payload: Row = {};
    for (const field of this.config.fields ?? []) {
      const value = this.formulario[field.key];
      if (value === '' || value === null || value === undefined) continue;
      payload[field.key] = field.type === 'number' ? Number(value) : value;
    }
    return payload;
  }

  private reiniciarFormulario(): void {
    this.formulario = {};
    for (const field of this.config?.fields ?? []) {
      this.formulario[field.key] = field.type === 'checkbox' ? false : field.optionsPath ? null : '';
    }
  }
}

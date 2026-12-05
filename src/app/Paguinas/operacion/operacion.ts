import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Api, API_BASE } from '../../Servicios/api';
import { AuthService } from '../../Servicios/auth.service';
import { canWritePage } from '../../Servicios/roles';

interface SelectOption {
  value: string | number;
  label: string;
}

interface Field {
  key: string;
  label: string;
  type?: string;
  options?: string[];
  optional?: boolean;
  min?: number;
  max?: number;
  relationEndpoint?: string;
  relationLabel?: (item: Record<string, any>) => string;
}

interface PageConfig {
  title: string;
  description: string;
  endpoint: string;
  icon?: string;
  editable?: boolean;
  fields?: Field[];
}

const pages: Record<string, PageConfig> = {
  usuarios: {
    title: 'Usuarios y Roles',
    description: 'Gestión de cuentas internas del equipo y asignación de permisos del sistema.',
    endpoint: '/usuarios',
    icon: 'manage_accounts',
    editable: true,
    fields: [
      { key: 'username', label: 'Nombre de usuario' },
      { key: 'password', label: 'Contraseña (mín. 6 caracteres)', type: 'password' },
      { key: 'nombre', label: 'Nombre' },
      { key: 'apellido', label: 'Apellido' },
      { key: 'email', label: 'Correo electrónico', type: 'email' },
      {
        key: 'rol',
        label: 'Rol del sistema',
        type: 'select',
        options: ['ADMIN', 'GERENTE', 'JEFE_PLANTA', 'ACOPIADOR', 'VENDEDOR', 'SUPERVISOR_CALIDAD'],
      },
    ],
  },
  proveedores: {
    title: 'Directorio de Proveedores',
    description: 'Registro de agricultores asociados, parcelas de origen y contratos comunales.',
    endpoint: '/proveedores',
    icon: 'handshake',
    editable: true,
    fields: [
      { key: 'nombreCompleto', label: 'Nombre completo' },
      { key: 'dniRuc', label: 'DNI / RUC' },
      { key: 'comunidadSector', label: 'Comunidad / sector' },
      { key: 'parcelaOrigen', label: 'Parcela de origen', optional: true },
      { key: 'codigoContratoComunal', label: 'Código contrato comunal', optional: true },
      { key: 'telefono', label: 'Teléfono de contacto', optional: true },
      { key: 'hectareas', label: 'Hectáreas cultivadas', type: 'number', min: 0, optional: true },
    ],
  },
  lotes: {
    title: 'Recepción de Cosecha',
    description: 'Control de ingreso de lotes de cacao en baba y asignación inmediata a cajones.',
    endpoint: '/cosecha/lotes',
    icon: 'agriculture',
    fields: [
      { key: 'codigoLote', label: 'Código de lote oficial' },
      { key: 'fechaCosecha', label: 'Fecha de cosecha', type: 'date' },
      { key: 'fechaRecepcion', label: 'Fecha de recepción', type: 'date' },
      {
        key: 'proveedorId',
        label: 'Agricultor / Proveedor',
        type: 'number',
        relationEndpoint: '/proveedores?soloActivos=true',
        relationLabel: p => `#${p['id']} · ${p['nombreCompleto']} (${p['dniRuc']})`,
      },
      {
        key: 'cajonId',
        label: 'Cajón disponible (opcional)',
        type: 'number',
        optional: true,
        relationEndpoint: '/cajones/disponibles',
        relationLabel: c => `#${c['id']} · ${c['codigoCajon']} (Cap. ${c['capacidadKg']} kg)`,
      },
      { key: 'variedad', label: 'Variedad de cacao' },
      { key: 'pesoBabaKg', label: 'Peso en baba (kg)', type: 'number', min: 0.1 },
      { key: 'observaciones', label: 'Observaciones generales', optional: true },
    ],
  },
  cajones: {
    title: 'Cajones de Fermentación',
    description: 'Estado, capacidad en kilogramos y tipo de madera de los cajones escalonados.',
    endpoint: '/cajones',
    icon: 'view_in_ar',
    editable: true,
    fields: [
      { key: 'codigoCajon', label: 'Código de cajón' },
      { key: 'capacidadKg', label: 'Capacidad máxima (kg)', type: 'number', min: 1 },
      { key: 'tipoMadera', label: 'Tipo de madera', optional: true },
    ],
  },
  fermentacion: {
    title: 'Monitoreo de Fermentación',
    description: 'Registro diario de volteos, lecturas de temperatura (45°C–50°C) y alertas técnicas.',
    endpoint: '/fermentacion',
    icon: 'thermostat',
    fields: [
      {
        key: 'loteId',
        label: 'Lote de cacao',
        type: 'number',
        relationEndpoint: '/cosecha/lotes',
        relationLabel: l => `#${l['id']} · ${l['codigoLote']} (${l['estado']})`,
      },
      { key: 'diaNumero', label: 'Día de proceso (1–6)', type: 'number', min: 1, max: 6 },
      { key: 'fechaRegistro', label: 'Fecha de medición', type: 'date' },
      { key: 'temperaturaCelsius', label: 'Temperatura (°C)', type: 'number', min: 0, max: 100 },
      { key: 'volteoRealizado', label: 'Volteo realizado', type: 'select', options: ['true', 'false'] },
      { key: 'observaciones', label: 'Observaciones de masa', optional: true },
    ],
  },
  secado: {
    title: 'Control de Secado',
    description: 'Monitoreo de pérdida de humedad (~7%) y obtención de peso seco para almacenamiento.',
    endpoint: '/secado',
    icon: 'wb_sunny',
    fields: [
      {
        key: 'loteId',
        label: 'Lote de cacao fermentado',
        type: 'number',
        relationEndpoint: '/cosecha/lotes',
        relationLabel: l => `#${l['id']} · ${l['codigoLote']} (${l['estado']})`,
      },
      { key: 'fechaInicio', label: 'Fecha inicio de secado', type: 'date' },
      { key: 'fechaFin', label: 'Fecha estimada/fin', type: 'date', optional: true },
      { key: 'humedadPorcentaje', label: 'Humedad final (%)', type: 'number', min: 0.1, max: 100 },
      { key: 'pesoSecoKg', label: 'Peso seco obtenido (kg)', type: 'number', min: 0.1 },
      { key: 'diasSecado', label: 'Días de exposición al sol', type: 'number', min: 0, optional: true },
      { key: 'observaciones', label: 'Observaciones', optional: true },
    ],
  },
  granos: {
    title: 'Inventario de Granos Secos',
    description: 'Pesajes de sacos de cacao seco de exportación (Sección 1) y grados de calidad.',
    endpoint: '/pesajes/seccion-1-granos',
    icon: 'grain',
    fields: [
      {
        key: 'loteId',
        label: 'Lote con secado completo',
        type: 'number',
        relationEndpoint: '/cosecha/lotes',
        relationLabel: l => `#${l['id']} · ${l['codigoLote']} (${l['estado']})`,
      },
      { key: 'fechaPesaje', label: 'Fecha de pesaje', type: 'date' },
      { key: 'pesoGranosKg', label: 'Peso de granos (kg)', type: 'number', min: 0.1 },
      { key: 'calidadGrado', label: 'Grado de calidad (Grado 1, Premium)', optional: true },
      { key: 'observaciones', label: 'Observaciones de empaque', optional: true },
    ],
  },
  derivados: {
    title: 'Procesamiento de Cacao y Derivados',
    description: 'Rendimientos de polvo, manteca de cacao y registro de mermas (Sección 2).',
    endpoint: '/pesajes/seccion-2-polvo',
    icon: 'cookie',
    fields: [
      {
        key: 'loteOrigenId',
        label: 'Lote de origen (con stock en Sección 1)',
        type: 'number',
        relationEndpoint: '/pesajes/seccion-1-granos',
        relationLabel: g => `#${g['lote']?.id} · ${g['lote']?.codigoLote} (Disp. ${g['stockDisponibleKg']} kg)`,
      },
      { key: 'fechaProcesamiento', label: 'Fecha de proceso', type: 'date' },
      { key: 'pesoMateriaPrimaKg', label: 'Materia prima usada (kg)', type: 'number', min: 0.1 },
      { key: 'pesoPolvoCacaoKg', label: 'Polvo de cacao obtenido (kg)', type: 'number', min: 0.1 },
      { key: 'pesoMantecaCacaoKg', label: 'Manteca obtenida (kg)', type: 'number', min: 0 },
      { key: 'pesoCascarillaMermaKg', label: 'Cascarilla / merma (kg)', type: 'number', min: 0 },
      { key: 'observaciones', label: 'Observaciones', optional: true },
    ],
  },
  pedidos: {
    title: 'Pedidos y Ventas Internacionales',
    description: 'Gestión de órdenes comerciales, reserva de existencias y precios internacionales.',
    endpoint: '/pedidos',
    icon: 'receipt_long',
    fields: [
      { key: 'numeroPedido', label: 'Número de contrato / pedido' },
      {
        key: 'clienteId',
        label: 'Cliente importador',
        type: 'number',
        relationEndpoint: '/clientes?soloActivos=true',
        relationLabel: c => `#${c['id']} · ${c['nombreEmpresa']} (${c['paisDestino']})`,
      },
      { key: 'fechaPedido', label: 'Fecha del pedido', type: 'date' },
      {
        key: 'seccionProducto',
        label: 'Tipo de producto',
        type: 'select',
        options: ['SECCION_1_GRANOS', 'SECCION_2_POLVO'],
      },
      { key: 'cantidadKg', label: 'Cantidad solicitada (kg)', type: 'number', min: 0.1 },
      { key: 'precioUnitarioUsd', label: 'Precio unitario (USD/kg)', type: 'number', min: 0.01 },
      { key: 'destinoFinal', label: 'País / puerto destino', optional: true },
      { key: 'notas', label: 'Condiciones de venta', optional: true },
    ],
  },
  packing: {
    title: 'Packing Lists y Despachos',
    description: 'Documentación para aduanas, contenedores marítimos y sacos de yute para exportar.',
    endpoint: '/packing-list',
    icon: 'local_shipping',
    fields: [
      { key: 'codigoPackingList', label: 'Código packing list' },
      {
        key: 'pedidoId',
        label: 'Pedido confirmado',
        type: 'number',
        relationEndpoint: '/pedidos',
        relationLabel: p => `#${p['id']} · ${p['numeroPedido']} (${p['estadoPedido']} - ${p['cantidadKg']} kg)`,
      },
      { key: 'fechaDespacho', label: 'Fecha de despacho', type: 'date' },
      { key: 'puertoOrigen', label: 'Puerto de origen' },
      { key: 'puertoDestino', label: 'Puerto de destino' },
      { key: 'navieraBuque', label: 'Naviera / buque', optional: true },
      { key: 'numeroContenedor', label: 'Número de contenedor', optional: true },
      { key: 'precintoAduanero', label: 'Precinto aduanero', optional: true },
      { key: 'totalSacosYute', label: 'Total sacos de yute', type: 'number', min: 1 },
      { key: 'pesoNetoKg', label: 'Peso neto total (kg)', type: 'number', min: 0.1 },
      { key: 'pesoBrutoKg', label: 'Peso bruto total (kg)', type: 'number', min: 0.1 },
      { key: 'observaciones', label: 'Observaciones de embarque', optional: true },
    ],
  },
  areas: {
    title: 'Áreas Operativas de Planta',
    description: 'Zonas físicas de la agroindustria, parámetros de fermentación y responsables.',
    endpoint: '/areas',
    icon: 'factory',
    editable: true,
    fields: [
      { key: 'nombre', label: 'Nombre del área' },
      { key: 'descripcion', label: 'Descripción de operaciones', optional: true },
      { key: 'responsable', label: 'Responsable de área', optional: true },
    ],
  },
  balance: {
    title: 'Balance Integral de Masas',
    description: 'Correlación del flujo productivo desde cacao en baba hasta exportación y mermas.',
    endpoint: '/balance/integral',
    icon: 'monitoring',
  },
};

@Component({
  selector: 'app-operacion',
  standalone: false,
  templateUrl: './operacion.html',
  styleUrl: './operacion.css',
})
export class Operacion implements OnInit, OnDestroy {
  config!: PageConfig;
  rows: Record<string, any>[] = [];
  draft: Record<string, any> = {};
  relationOptions: Record<string, SelectOption[]> = {};
  loading = true;
  saving = false;
  lookingUp = false;
  actionBusyId: number | null = null;
  onlyAlerts = false;
  error = '';
  notice = '';
  routeKey = '';
  editingId: number | null = null;
  detail: Record<string, any> | null = null;
  detailList: Record<string, any>[] | null = null;
  lookupId = '';
  searchQuery = '';
  showForm = false;
  private routeSub?: Subscription;

  constructor(private route: ActivatedRoute, private api: Api, private auth: AuthService) {}

  canWrite(): boolean {
    return canWritePage(this.routeKey, this.auth.role);
  }

  hasRowActions(): boolean {
    return ['usuarios', 'proveedores', 'lotes', 'cajones', 'fermentacion', 'pedidos', 'packing', 'areas'].includes(
      this.routeKey
    );
  }

  ngOnInit(): void {
    this.routeSub = this.route.data.subscribe(data => {
      this.routeKey = data['page'];
      this.config = pages[this.routeKey];
      this.draft = {};
      this.editingId = null;
      this.detail = null;
      this.detailList = null;
      this.lookupId = '';
      this.searchQuery = '';
      this.showForm = false;
      this.onlyAlerts = false;
      this.error = '';
      this.notice = '';
      this.relationOptions = {};
      this.load();
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    const listEndpoint =
      this.routeKey === 'fermentacion' && this.onlyAlerts ? '/fermentacion/alertas' : this.config.endpoint;

    this.api.get<Record<string, any>[] | Record<string, any>>(listEndpoint).subscribe({
      next: data => {
        this.rows = Array.isArray(data) ? data : data && typeof data === 'object' ? [data] : [];
        this.loading = false;
      },
      error: e => {
        this.error = this.message(e);
        this.loading = false;
      },
    });
  }

  toggleAlertsFilter(): void {
    this.onlyAlerts = !this.onlyAlerts;
    this.load();
  }

  loadRelations(): void {
    for (const field of this.config.fields || []) {
      if (!field.relationEndpoint || !field.relationLabel) continue;
      const labelFn = field.relationLabel;
      this.api.get<Record<string, any>[]>(field.relationEndpoint).subscribe({
        next: items => {
          this.relationOptions[field.key] = (items || []).map(item => ({
            value:
              field.key === 'loteOrigenId' && item['lote']?.id ? item['lote'].id : item['id'],
            label: labelFn(item),
          }));
        },
        error: () => {
          this.relationOptions[field.key] = [];
        },
      });
    }
  }

  get filteredRows(): Record<string, any>[] {
    if (!this.searchQuery.trim()) return this.rows;
    const q = this.searchQuery.toLowerCase();
    return this.rows.filter(row =>
      Object.values(row).some(val => {
        if (val === null || val === undefined) return false;
        if (typeof val === 'object') return JSON.stringify(val).toLowerCase().includes(q);
        return String(val).toLowerCase().includes(q);
      })
    );
  }

  get balanceSummary(): Record<string, any> | null {
    return this.routeKey === 'balance' && this.rows.length ? this.rows[0] : null;
  }

  isFieldRequired(field: Field): boolean {
    if (field.optional) return false;
    if (field.key === 'password' && this.editingId !== null) return false;
    return true;
  }

  save(): void {
    if (this.saving) return;
    this.saving = true;
    this.error = '';
    this.notice = '';

    const endpoint =
      this.routeKey === 'fermentacion'
        ? '/fermentacion/monitoreo'
        : this.routeKey === 'secado'
        ? '/secado/control'
        : this.config.endpoint;

    const payload: Record<string, any> = {};
    for (const f of this.config.fields || []) {
      const raw = this.draft[f.key];
      if (raw === '' || raw === null || raw === undefined) {
        if (!f.optional && !(f.key === 'password' && this.editingId !== null)) {
          payload[f.key] = raw;
        }
        continue;
      }
      if (f.type === 'number') {
        payload[f.key] = Number(raw);
      } else {
        payload[f.key] = typeof raw === 'string' ? raw.trim() : raw;
      }
    }

    if (this.routeKey === 'fermentacion') {
      payload['volteoRealizado'] = payload['volteoRealizado'] === 'true' || payload['volteoRealizado'] === true;
    }

    if (this.routeKey === 'usuarios' && this.editingId !== null && !payload['password']) {
      delete payload['password'];
    }

    const request =
      this.editingId !== null
        ? this.api.put(`${endpoint}/${this.editingId}`, payload)
        : this.api.post(endpoint, payload);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.draft = {};
        const wasEdit = this.editingId !== null;
        this.editingId = null;
        this.showForm = false;
        this.notice = wasEdit ? 'Registro actualizado exitosamente.' : 'Registro guardado exitosamente.';
        this.load();
      },
      error: e => {
        this.saving = false;
        this.error = this.message(e);
      },
    });
  }

  startNew(): void {
    this.editingId = null;
    this.draft = {};
    this.error = '';
    this.notice = '';
    this.showForm = true;
    this.loadRelations();
  }

  cancelForm(): void {
    this.editingId = null;
    this.draft = {};
    this.showForm = false;
  }

  edit(row: Record<string, any>): void {
    this.editingId = row['id'];
    this.draft = {};
    for (const field of this.config.fields || []) {
      this.draft[field.key] = field.key === 'password' ? '' : (row[field.key] ?? '');
    }
    this.detail = null;
    this.detailList = null;
    this.showForm = true;
    this.error = '';
    this.notice = '';
    this.loadRelations();
  }

  completeFermentation(lote: Record<string, any>): void {
    if (!lote?.['id'] || this.actionBusyId !== null) return;
    if (!confirm(`¿Completar fermentación del lote ${lote['codigoLote'] || '#' + lote['id']} y liberar su cajón?`)) {
      return;
    }
    this.actionBusyId = lote['id'];
    this.error = '';
    this.notice = '';
    this.api.post(`/fermentacion/completar/${lote['id']}`, {}).subscribe({
      next: () => {
        this.actionBusyId = null;
        this.notice = `Fermentación del lote ${lote['codigoLote'] || lote['id']} completada y cajón liberado.`;
        this.load();
      },
      error: e => {
        this.actionBusyId = null;
        this.error = this.message(e);
      },
    });
  }

  confirmOrder(row: Record<string, any>): void {
    if (this.actionBusyId !== null) return;
    if (!confirm(`¿Confirmar el pedido ${row['numeroPedido']} y descontar ${row['cantidadKg']} kg del inventario?`)) {
      return;
    }
    this.actionBusyId = row['id'];
    this.error = '';
    this.notice = '';
    this.api.post(`/pedidos/${row['id']}/confirmar`, {}).subscribe({
      next: () => {
        this.actionBusyId = null;
        this.notice = `Pedido ${row['numeroPedido']} confirmado y stock descontado correctamente.`;
        this.load();
      },
      error: e => {
        this.actionBusyId = null;
        this.error = this.message(e);
      },
    });
  }

  cancelOrder(row: Record<string, any>): void {
    if (this.actionBusyId !== null) return;
    if (!confirm(`¿Cancelar el pedido ${row['numeroPedido']}? Si ya estaba confirmado, el stock será restaurado.`)) {
      return;
    }
    this.actionBusyId = row['id'];
    this.error = '';
    this.notice = '';
    this.api.patch(`/pedidos/${row['id']}/cancelar`, {}).subscribe({
      next: () => {
        this.actionBusyId = null;
        this.notice = `Pedido ${row['numeroPedido']} cancelado correctamente.`;
        this.load();
      },
      error: e => {
        this.actionBusyId = null;
        this.error = this.message(e);
      },
    });
  }

  setBoxState(row: Record<string, any>, state: string): void {
    if (this.actionBusyId !== null) return;
    if (!confirm(`¿Cambiar el estado del cajón ${row['codigoCajon']} a ${state}?`)) return;
    this.actionBusyId = row['id'];
    this.error = '';
    this.notice = '';
    this.api.patch(`/cajones/${row['id']}/estado?estado=${state}`).subscribe({
      next: () => {
        this.actionBusyId = null;
        this.notice = `Estado del cajón ${row['codigoCajon']} actualizado a ${state}.`;
        this.load();
      },
      error: e => {
        this.actionBusyId = null;
        this.error = this.message(e);
      },
    });
  }

  showDetail(row: Record<string, any>): void {
    const endpoints: Record<string, string> = {
      usuarios: '/usuarios',
      proveedores: '/proveedores',
      lotes: '/cosecha/lotes',
      cajones: '/cajones',
      pedidos: '/pedidos',
      packing: '/packing-list',
      areas: '/areas',
    };
    if (!endpoints[this.routeKey] || !row['id']) return;
    this.error = '';
    this.api.get<Record<string, any>>(`${endpoints[this.routeKey]}/${row['id']}`).subscribe({
      next: data => {
        this.detail = data;
        this.detailList = null;
      },
      error: e => (this.error = this.message(e)),
    });
  }

  lookupLot(): void {
    const endpoints: Record<string, string> = {
      fermentacion: '/fermentacion/lote',
      secado: '/secado/lote',
      granos: '/pesajes/seccion-1-granos/lote',
    };
    if (!this.lookupId || !endpoints[this.routeKey]) return;
    this.lookingUp = true;
    this.error = '';
    this.notice = '';
    this.api.get<any>(`${endpoints[this.routeKey]}/${encodeURIComponent(this.lookupId.trim())}`).subscribe({
      next: data => {
        this.lookingUp = false;
        if (Array.isArray(data)) {
          this.detail = null;
          this.detailList = data;
          if (!data.length) {
            this.notice = `No se encontraron registros para el lote ID ${this.lookupId}.`;
          }
        } else {
          this.detailList = null;
          this.detail = data;
        }
      },
      error: e => {
        this.lookingUp = false;
        this.detail = null;
        this.detailList = null;
        this.error = this.message(e);
      },
    });
  }

  lookupCode(): void {
    if (!this.lookupId) return;
    this.lookingUp = true;
    this.error = '';
    this.api.get<any>(`/cosecha/lotes/codigo/${encodeURIComponent(this.lookupId.trim())}`).subscribe({
      next: data => {
        this.lookingUp = false;
        this.detailList = null;
        this.detail = data;
      },
      error: e => {
        this.lookingUp = false;
        this.detail = null;
        this.error = this.message(e);
      },
    });
  }

  toggleActive(row: Record<string, any>): void {
    if (this.actionBusyId !== null) return;
    const isActivating = row['activo'] === false;
    const label = row['username'] || row['nombreCompleto'] || '#' + row['id'];
    if (!confirm(`¿${isActivating ? 'Activar' : 'Desactivar'} el registro ${label}?`)) return;

    this.actionBusyId = row['id'];
    this.error = '';
    this.notice = '';
    const root = this.routeKey === 'usuarios' ? '/usuarios' : '/proveedores';
    this.api.patch(`${root}/${row['id']}/estado?activo=${isActivating}`).subscribe({
      next: () => {
        this.actionBusyId = null;
        this.notice = isActivating ? 'Registro activado correctamente.' : 'Registro desactivado correctamente.';
        this.load();
      },
      error: e => {
        this.actionBusyId = null;
        this.error = this.message(e);
      },
    });
  }

  value(row: Record<string, any>, key: string): string {
    const v = row[key];
    return v && typeof v === 'object'
      ? v.nombreEmpresa || v.nombreCompleto || v.codigoLote || v.codigoCajon || v.numeroPedido || JSON.stringify(v)
      : v === null || v === undefined || v === ''
      ? '—'
      : String(v);
  }

  keys(row: Record<string, any>): string[] {
    const hidden =
      this.routeKey === 'fermentacion'
        ? ['fechaCreacion', 'fechaHoraCreacion']
        : ['fechaCreacion', 'fechaRegistro', 'fechaHoraCreacion'];
    return Object.keys(row).filter(k => !hidden.includes(k));
  }

  getDetailEntries(): [string, any][] {
    if (!this.detail) return [];
    return Object.entries(this.detail);
  }

  formatEntryValue(val: any): string {
    if (val === null || val === undefined) return '—';
    if (typeof val === 'object') {
      return val.nombreEmpresa || val.nombreCompleto || val.codigoLote || val.codigoCajon || val.numeroPedido || JSON.stringify(val, null, 2);
    }
    return String(val);
  }

  private message(e: HttpErrorResponse): string {
    if (e.status === 0) return `No se pudo conectar. Verifica que el backend esté activo (${API_BASE}).`;
    if (e.error?.details) {
      return Object.values(e.error.details).join(' · ');
    }
    return e.error?.message || e.error?.error || `El backend respondió con estado ${e.status}.`;
  }
}

import { Component, OnInit } from '@angular/core';
import { Api, API_BASE } from '../../Servicios/api';
import { AuthService } from '../../Servicios/auth.service';
import { canAccessPage, ROLE_LABELS, AppRole } from '../../Servicios/roles';

export interface MetricCard {
  label: string;
  value: string;
  icon: string;
  tone: 'primary' | 'cacao' | 'amber' | 'emerald' | 'rose' | 'blue';
  highlight?: boolean;
}

@Component({
  selector: 'app-detalles',
  standalone: false,
  templateUrl: './detalles.html',
  styleUrl: './detalles.css',
})
export class Detalles implements OnInit {
  readonly links = [
    { page: 'lotes', path: '/lotes', title: 'Cosecha de Lotes', desc: 'Recepción de cacao en baba y pesajes', icon: 'agriculture', tone: 'green' },
    { page: 'cajones', path: '/cajones', title: 'Cajones', desc: 'Control de disponibilidad y tipos de madera', icon: 'view_in_ar', tone: 'sand' },
    { page: 'fermentacion', path: '/fermentacion', title: 'Fermentación', desc: 'Monitoreo de volteos y curvas térmicas', icon: 'thermostat', tone: 'green' },
    { page: 'secado', path: '/secado', title: 'Control de Secado', desc: 'Medición de humedad y peso seco final', icon: 'wb_sunny', tone: 'sand' },
    { page: 'productos', path: '/productos', title: 'Inventario Central', desc: 'Visión consolidada de stock por secciones', icon: 'inventory_2', tone: 'green' },
    { page: 'granos', path: '/granos', title: 'Granos Secos', desc: 'Stock de sacos y pesajes de Sección 1', icon: 'grain', tone: 'sand' },
    { page: 'derivados', path: '/derivados', title: 'Polvo y Manteca', desc: 'Procesamiento de Sección 2 y mermas', icon: 'cookie', tone: 'green' },
    { page: 'clientes', path: '/clientes', title: 'Directorio Clientes', desc: 'Importadores internacionales asociados', icon: 'corporate_fare', tone: 'sand' },
    { page: 'proveedores', path: '/proveedores', title: 'Proveedores', desc: 'Agricultores y parcelas comunales', icon: 'handshake', tone: 'green' },
    { page: 'pedidos', path: '/pedidos', title: 'Pedidos y Ventas', desc: 'Contratos comerciales y reserva de stock', icon: 'receipt_long', tone: 'sand' },
    { page: 'packing', path: '/packing', title: 'Packing Lists', desc: 'Contenedores y despachos marítimos', icon: 'local_shipping', tone: 'green' },
    { page: 'balance', path: '/balance', title: 'Balance de Masas', desc: 'Flujo integral de materia prima y mermas', icon: 'monitoring', tone: 'sand' },
    { page: 'usuarios', path: '/usuarios', title: 'Gestión Usuarios', desc: 'Cuentas internas y asignación de roles', icon: 'manage_accounts', tone: 'green' },
    { page: 'areas', path: '/areas', title: 'Áreas de Planta', desc: 'Infraestructura agroindustrial', icon: 'factory', tone: 'sand' },
  ];

  summary: Record<string, any> | null = null;
  metrics: MetricCard[] = [];
  varietyBreakdown: { label: string; kg: number }[] = [];
  countryBreakdown: { label: string; kg: number }[] = [];
  error = '';
  loading = true;

  constructor(private api: Api, private auth: AuthService) {}

  get username(): string {
    return this.auth.username || 'Usuario';
  }

  get role(): string {
    return this.auth.role;
  }

  get roleLabel(): string {
    return ROLE_LABELS[this.role as AppRole] || this.role || 'Operador';
  }

  can(page: string): boolean {
    return canAccessPage(page, this.role);
  }

  get visibleLinks(): typeof this.links {
    return this.links.filter(link => this.can(link.page));
  }

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    this.error = '';
    this.api.get<Record<string, any>>('/dashboard/resumen').subscribe({
      next: d => {
        this.summary = d;
        this.metrics = this.buildMetrics(d);
        this.varietyBreakdown = Object.entries(d['distribucionPorVariedad'] || {}).map(([label, kg]) => ({
          label,
          kg: Number(kg),
        }));
        this.countryBreakdown = Object.entries(d['exportacionesPorPais'] || {}).map(([label, kg]) => ({
          label,
          kg: Number(kg),
        }));
        this.loading = false;
      },
      error: e => {
        this.error =
          e.status === 0
            ? `No hay conexión con el backend (${API_BASE}).`
            : e.error?.message || `No se pudo cargar el resumen (${e.status}).`;
        this.loading = false;
      },
    });
  }

  private buildMetrics(summary: Record<string, any>): MetricCard[] {
    const alerts = Number(summary['alertasTemperaturaActivas'] ?? 0);
    return [
      {
        label: 'Cosecha Recibida',
        value: `${Number(summary['totalCosechadoKg'] ?? 0).toLocaleString()} kg`,
        icon: 'agriculture',
        tone: 'emerald',
      },
      {
        label: 'Stock Granos Secos',
        value: `${Number(summary['stockDisponibleGranosKg'] ?? 0).toLocaleString()} kg`,
        icon: 'grain',
        tone: 'cacao',
      },
      {
        label: 'Stock Polvo & Manteca',
        value: `${Number(summary['stockDisponiblePolvoKg'] ?? 0).toLocaleString()} kg`,
        icon: 'cookie',
        tone: 'primary',
      },
      {
        label: 'Total Ventas',
        value: `$ ${Number(summary['totalVentasUsd'] ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        icon: 'payments',
        tone: 'emerald',
      },
      {
        label: 'Lotes en Fermentación',
        value: String(summary['lotesEnFermentacion'] ?? 0),
        icon: 'thermostat',
        tone: 'blue',
      },
      {
        label: 'Pedidos Pendientes',
        value: String(summary['pedidosPendientes'] ?? 0),
        icon: 'pending_actions',
        tone: 'amber',
      },
      {
        label: 'Alertas Temperatura',
        value: String(alerts),
        icon: 'warning',
        tone: alerts > 0 ? 'rose' : 'emerald',
        highlight: alerts > 0,
      },
      {
        label: 'Total Exportado',
        value: `${Number(summary['totalExportadoKg'] ?? 0).toLocaleString()} kg`,
        icon: 'directions_boat',
        tone: 'primary',
      },
    ];
  }
}

import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ServicioCust } from '../../Servicios/serviciocust';
import { roleLabel } from '../../Servicios/roles';

interface ResumenMetricas {
  totalCosechadoKg: number;
  stockDisponibleGranosKg: number;
  stockDisponiblePolvoKg: number;
  totalVentasUsd: number;
  lotesEnFermentacion: number;
  pedidosPendientes: number;
  alertasTemperaturaActivas: number;
  totalExportadoKg: number;
}
interface Resumen extends ResumenMetricas {
  distribucionPorVariedad?: Record<string, number>;
  exportacionesPorPais?: Record<string, number>;
}
@Component({
  selector: 'app-detalles',
  standalone: false,
  templateUrl: './detalles.html',
  styleUrl: './detalles.css',
})
export class Detalles implements OnInit {
  resumen: Resumen | null = null;
  error = '';
  cargando = true;
  desde = '';
  hasta = '';
  readonly roleLabel = roleLabel;
  readonly indicadores: { key: keyof ResumenMetricas; label: string; unit: string }[] = [
    { key: 'totalCosechadoKg', label: 'Total cosechado', unit: 'kg' },
    { key: 'stockDisponibleGranosKg', label: 'Granos disponibles', unit: 'kg' },
    { key: 'stockDisponiblePolvoKg', label: 'Polvo disponible', unit: 'kg' },
    { key: 'totalVentasUsd', label: 'Ventas totales', unit: 'USD' },
    { key: 'lotesEnFermentacion', label: 'Lotes fermentando', unit: 'lotes' },
    { key: 'pedidosPendientes', label: 'Pedidos pendientes', unit: 'pedidos' },
    { key: 'alertasTemperaturaActivas', label: 'Alertas de temperatura', unit: 'alertas' },
    { key: 'totalExportadoKg', label: 'Cacao exportado', unit: 'kg' },
  ];

  constructor(public readonly api: ServicioCust, private readonly changeDetector: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.cargarResumen();
  }

  cargarResumen(): void {
    const params = new URLSearchParams();
    if (this.desde) params.set('desde', this.desde);
    if (this.hasta) params.set('hasta', this.hasta);
    const query = params.toString();
    this.cargando = true;
    this.api.get<Resumen>(`/dashboard/resumen${query ? `?${query}` : ''}`).subscribe({
      next: (resumen) => {
        this.resumen = resumen;
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.error = error.status === 0 ? 'No se pudo conectar con el backend.' : `No se pudo cargar el panel (error ${error.status}).`;
        this.cargando = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  barra(valor: number, datos: Record<string, number> | undefined): number {
    const maximo = Math.max(1, ...Object.values(datos ?? {}).map(Number));
    return Math.max(3, (Number(valor) / maximo) * 100);
  }

  tieneVariedades(): boolean { return Object.keys(this.resumen?.distribucionPorVariedad ?? {}).length > 0; }
  tieneExportaciones(): boolean { return Object.keys(this.resumen?.exportacionesPorPais ?? {}).length > 0; }

  exportarPdf(): void {
    if (!this.resumen) return;
    const filas = [
      ...this.indicadores.map(item => [item.label, `${this.resumen![item.key]} ${item.unit}`]),
      ...Object.entries(this.resumen.distribucionPorVariedad ?? {}).map(([nombre, valor]) => [`Variedad: ${nombre}`, `${valor} kg`]),
      ...Object.entries(this.resumen.exportacionesPorPais ?? {}).map(([nombre, valor]) => [`Exportación: ${nombre}`, `${valor} kg`]),
    ];
    this.api.imprimirComoPdf('Dashboard de Cacao Premium', ['Indicador', 'Valor'], filas);
  }
}

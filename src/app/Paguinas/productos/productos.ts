import { Component, OnInit } from '@angular/core';
import { Api, API_BASE } from '../../Servicios/api';
import { AuthService } from '../../Servicios/auth.service';
import { canAccessPage } from '../../Servicios/roles';

@Component({
  selector: 'app-productos',
  standalone: false,
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {
  loading = true;
  error = '';
  totalGranosSecosKg = 0;
  stockDisponibleGranosKg = 0;
  totalPolvoCacaoKg = 0;
  stockDisponiblePolvoKg = 0;

  constructor(private api: Api, private auth: AuthService) {}

  get canAccessBalance(): boolean {
    return canAccessPage('balance', this.auth.role);
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = '';
    this.api.get<Record<string, any>>('/dashboard/resumen').subscribe({
      next: data => {
        this.totalGranosSecosKg = Number(data['totalGranosSecosKg'] ?? 0);
        this.stockDisponibleGranosKg = Number(data['stockDisponibleGranosKg'] ?? 0);
        this.totalPolvoCacaoKg = Number(data['totalPolvoCacaoKg'] ?? 0);
        this.stockDisponiblePolvoKg = Number(data['stockDisponiblePolvoKg'] ?? 0);
        this.loading = false;
      },
      error: e => {
        this.error =
          e.status === 0
            ? `No se pudo conectar con el servidor (${API_BASE}).`
            : e.error?.message || `Error al cargar inventario (${e.status}).`;
        this.loading = false;
      },
    });
  }
}

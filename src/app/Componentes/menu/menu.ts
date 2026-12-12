import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ServicioCust } from '../../Servicios/serviciocust';





@Component({
  selector: 'app-menu',

  standalone: false,
  templateUrl: './menu.html',
})
export class Menu {
  constructor(public readonly api: ServicioCust, private readonly router: Router) {}

  salir(): void {
    this.api.cerrarSesion();
    this.router.navigate(['/acceso']);
  }
}

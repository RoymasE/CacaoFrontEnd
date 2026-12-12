import { Component } from '@angular/core';

@Component({
  selector: 'app-sin-permiso',
  standalone: false,
  template: '<main class="page narrow"><section class="panel"><p class="eyebrow">ACCESO RESTRINGIDO</p><h1>No tienes permiso para este módulo</h1><p class="muted">Las opciones que puedes utilizar aparecen en el menú según tu perfil.</p><a class="primary link-button" routerLink="/panel">Volver a mi panel</a></section></main>',
})
export class SinPermiso {}

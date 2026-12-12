import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Reguistros } from './Paguinas/reguistros/reguistros';
import { Productos } from './Paguinas/productos/productos';
import { Detalles } from './Paguinas/detalles/detalles';
import { Operacion } from './Paguinas/operaciones/operacion';
import { authGuard } from './Servicios/auth-guard';
import { Inicio } from './Paguinas/inicio/inicio';
import { SinPermiso } from './Paguinas/sin-permiso/sin-permiso';

const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Inicio },
  { path: 'acceso', component: Reguistros },
  { path: 'panel', component: Detalles, canActivate: [authGuard], data: { page: 'dashboard' } },
  { path: 'clientes', component: Productos, canActivate: [authGuard], data: { page: 'clientes' } },
  { path: 'productos', component: Operacion, canActivate: [authGuard], data: { page: 'catalogo' } },
  { path: 'areas', component: Operacion, canActivate: [authGuard], data: { page: 'areas' } },
  { path: 'proveedores', component: Operacion, canActivate: [authGuard], data: { page: 'proveedores' } },
  { path: 'cajones', component: Operacion, canActivate: [authGuard], data: { page: 'cajones' } },
  { path: 'lotes', component: Operacion, canActivate: [authGuard], data: { page: 'cosecha' } },
  { path: 'fermentacion', component: Operacion, canActivate: [authGuard], data: { page: 'fermentacion' } },
  { path: 'secado', component: Operacion, canActivate: [authGuard], data: { page: 'secado' } },
  { path: 'granos', component: Operacion, canActivate: [authGuard], data: { page: 'granos' } },
  { path: 'derivados', component: Operacion, canActivate: [authGuard], data: { page: 'derivados' } },
  { path: 'pedidos', component: Operacion, canActivate: [authGuard], data: { page: 'pedidos' } },
  { path: 'packing', component: Operacion, canActivate: [authGuard], data: { page: 'packing' } },
  { path: 'balance', component: Operacion, canActivate: [authGuard], data: { page: 'balance' } },
  { path: 'usuarios', component: Operacion, canActivate: [authGuard], data: { page: 'usuarios' } },
  { path: 'empleados', component: Operacion, canActivate: [authGuard], data: { page: 'empleados' } },
  { path: 'sin-permiso', component: SinPermiso },
  { path: '**', redirectTo: 'inicio' },
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}

import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { Menu } from './Componentes/menu/menu';
import { Reguistros } from './Paguinas/reguistros/reguistros';
import { Productos } from './Paguinas/productos/productos';
import { Detalles } from './Paguinas/detalles/detalles';
import { Operacion } from './Paguinas/operaciones/operacion';
import { Inicio } from './Paguinas/inicio/inicio';
import { SinPermiso } from './Paguinas/sin-permiso/sin-permiso';

@NgModule({
  declarations: [App, Menu, Reguistros, Productos, Detalles, Operacion, Inicio, SinPermiso],
  imports: [BrowserModule, AppRoutingModule, FormsModule, HttpClientModule],
  providers: [provideBrowserGlobalErrorListeners()],
  bootstrap: [App],
})
export class AppModule {}

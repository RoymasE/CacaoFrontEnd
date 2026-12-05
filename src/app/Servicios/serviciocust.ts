import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Customer } from '../modelos/customers';
import { Api } from './api';

@Injectable({ providedIn: 'root' })
export class ServicioCust {
  constructor(private api: Api) {}

  listar(): Observable<Customer[]> {
    return this.api.get<Customer[]>('/clientes');
  }

  crear(customer: Customer): Observable<Customer> {
    return this.api.post<Customer>('/clientes', customer);
  }

  actualizar(id: number, customer: Customer): Observable<Customer> {
    return this.api.put<Customer>(`/clientes/${id}`, customer);
  }

  estado(id: number, activo: boolean): Observable<void> {
    return this.api.patch<void>(`/clientes/${id}/estado?activo=${activo}`, {});
  }
}

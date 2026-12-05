import { canAccessPage, canWritePage } from './roles';

describe('Roles RBAC matrix', () => {
  it('grants ADMIN access and write permissions to all core modules', () => {
    expect(canAccessPage('usuarios', 'ADMIN')).toBe(true);
    expect(canWritePage('usuarios', 'ADMIN')).toBe(true);
    expect(canAccessPage('balance', 'ADMIN')).toBe(true);
  });

  it('restricts VENDEDOR to commercial modules and dashboard only', () => {
    expect(canAccessPage('resumen', 'VENDEDOR')).toBe(true);
    expect(canAccessPage('clientes', 'VENDEDOR')).toBe(true);
    expect(canAccessPage('pedidos', 'VENDEDOR')).toBe(true);
    expect(canAccessPage('packing', 'VENDEDOR')).toBe(true);
    expect(canAccessPage('usuarios', 'VENDEDOR')).toBe(false);
    expect(canAccessPage('fermentacion', 'VENDEDOR')).toBe(false);
  });

  it('restricts ACOPIADOR to proveedores, lotes (write) and cajones (read)', () => {
    expect(canWritePage('proveedores', 'ACOPIADOR')).toBe(true);
    expect(canWritePage('lotes', 'ACOPIADOR')).toBe(true);
    expect(canAccessPage('cajones', 'ACOPIADOR')).toBe(true);
    expect(canWritePage('cajones', 'ACOPIADOR')).toBe(false);
    expect(canAccessPage('pedidos', 'ACOPIADOR')).toBe(false);
  });
});

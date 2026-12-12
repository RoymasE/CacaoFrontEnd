export type AppRole =
  | 'ADMIN'
  | 'GERENTE'
  | 'JEFE_PLANTA'
  | 'ACOPIADOR'
  | 'VENDEDOR'
  | 'SUPERVISOR_CALIDAD';

export type PageKey =
  | 'dashboard' | 'catalogo' | 'cosecha' | 'cajones' | 'fermentacion' | 'secado'
  | 'granos' | 'derivados' | 'clientes' | 'proveedores' | 'pedidos' | 'packing'
  | 'balance' | 'usuarios' | 'areas' | 'empleados';

export interface NavigationItem {
  page: PageKey;
  label: string;
  path: string;
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

const allPages: PageKey[] = [
  'dashboard', 'catalogo', 'cosecha', 'cajones', 'fermentacion', 'secado', 'granos',
  'derivados', 'clientes', 'proveedores', 'pedidos', 'packing', 'balance', 'usuarios', 'areas', 'empleados',
];

const roleAccess: Record<AppRole, { read: PageKey[]; write: PageKey[] }> = {
  ADMIN: { read: allPages, write: allPages },
  GERENTE: { read: allPages, write: allPages },
  JEFE_PLANTA: {
    read: ['dashboard', 'catalogo', 'balance', 'cosecha', 'cajones', 'fermentacion', 'secado', 'granos', 'derivados'],
    write: ['cosecha', 'cajones', 'fermentacion', 'secado', 'granos', 'derivados'],
  },
  ACOPIADOR: {
    read: ['dashboard', 'cajones', 'proveedores', 'cosecha'],
    write: ['proveedores', 'cosecha'],
  },
  VENDEDOR: {
    read: ['dashboard', 'clientes', 'pedidos', 'packing'],
    write: ['clientes', 'pedidos', 'packing'],
  },
  SUPERVISOR_CALIDAD: {
    read: ['dashboard', 'cajones', 'fermentacion', 'secado', 'balance'],
    write: ['fermentacion', 'secado'],
  },
};

const groups: NavigationGroup[] = [
  { label: 'Producción', items: [
    { page: 'cosecha', label: 'Cosecha de lotes', path: '/lotes' },
    { page: 'cajones', label: 'Cajones', path: '/cajones' },
    { page: 'fermentacion', label: 'Fermentación', path: '/fermentacion' },
    { page: 'secado', label: 'Secado', path: '/secado' },
  ] },
  { label: 'Inventario', items: [
    { page: 'catalogo', label: 'Catálogo general', path: '/productos' },
    { page: 'granos', label: 'Granos secos', path: '/granos' },
    { page: 'derivados', label: 'Polvo y manteca', path: '/derivados' },
    { page: 'balance', label: 'Balance de masas', path: '/balance' },
  ] },
  { label: 'Comercial', items: [
    { page: 'clientes', label: 'Clientes', path: '/clientes' },
    { page: 'proveedores', label: 'Proveedores', path: '/proveedores' },
    { page: 'pedidos', label: 'Pedidos y ventas', path: '/pedidos' },
    { page: 'packing', label: 'Despachos', path: '/packing' },
  ] },
  { label: 'Gestión', items: [
    { page: 'empleados', label: 'Empleados', path: '/empleados' },
    { page: 'usuarios', label: 'Usuarios y roles', path: '/usuarios' },
    { page: 'areas', label: 'Áreas de planta', path: '/areas' },
  ] },
];

export function isAppRole(role: string | null): role is AppRole {
  return role !== null && role in roleAccess;
}

export function canAccessPage(page: PageKey, role: string | null): boolean {
  return isAppRole(role) && roleAccess[role].read.includes(page);
}

export function canWritePage(page: PageKey, role: string | null): boolean {
  return isAppRole(role) && roleAccess[role].write.includes(page);
}

export function navigationForRole(role: string | null): NavigationGroup[] {
  return groups
    .map(group => ({ ...group, items: group.items.filter(item => canAccessPage(item.page, role)) }))
    .filter(group => group.items.length > 0);
}

export function roleLabel(role: string | null): string {
  const labels: Record<AppRole, string> = {
    ADMIN: 'Administrador',
    GERENTE: 'Gerente',
    JEFE_PLANTA: 'Jefe de planta',
    ACOPIADOR: 'Acopiador',
    VENDEDOR: 'Vendedor',
    SUPERVISOR_CALIDAD: 'Supervisor de calidad',
  };
  return isAppRole(role) ? labels[role] : 'Sin perfil';
}

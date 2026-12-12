import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ServicioCust } from './serviciocust';
import { canAccessPage, isAppRole, PageKey } from './roles';

export const authGuard: CanActivateFn = (route) => {
  const api = inject(ServicioCust);
  const router = inject(Router);
  if (!api.obtenerToken() || !isAppRole(api.rol())) {
    api.cerrarSesion();
    return router.createUrlTree(['/acceso']);
  }

  const page = route.data['page'] as PageKey | undefined;
  if (page && !canAccessPage(page, api.rol())) return router.createUrlTree(['/sin-permiso']);
  return true;
};

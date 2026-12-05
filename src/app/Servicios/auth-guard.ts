import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { canAccessPage } from './roles';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const auth = inject(AuthService);

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/acceso'], { queryParams: { returnUrl: state.url } });
  }

  const page = route.data['page'] as string | undefined;
  if (page && !canAccessPage(page, auth.role)) {
    return router.createUrlTree(['/sin-permiso']);
  }

  return true;
};

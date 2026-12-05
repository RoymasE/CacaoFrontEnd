import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const isPublicAuth =
    request.url.endsWith('/auth/login') || request.url.endsWith('/auth/register');

  const token = auth.isAuthenticated() ? auth.token : null;
  const req =
    token && !isPublicAuth
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !isPublicAuth) {
        auth.clearSession();
        if (!router.url.startsWith('/acceso')) {
          router.navigate(['/acceso'], { queryParams: { returnUrl: router.url } });
        }
      }
      return throwError(() => err);
    })
  );
};

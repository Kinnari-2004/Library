import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  return next(req).pipe(
    catchError(err => {
      if (err.status === 401 || err.status === 403) {
        localStorage.removeItem('lib_token');
        localStorage.removeItem('lib_user');
        router.navigate(['/auth/login']);
      }
      if (err.status >= 500) {
        console.error('Server error:', err);
      }
      return throwError(() => err);
    })
  );
};

import { HttpInterceptorFn } from '@angular/common/http';

const NO_AUTH_URLS = ['/api/auth/login', '/api/auth/register'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('lib_token');
  const skipAuth = NO_AUTH_URLS.some(url => req.url.includes(url));
  if (token && !skipAuth) {
    const cloned = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    return next(cloned);
  }
  return next(req);
};

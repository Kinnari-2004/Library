import { Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  {
    path: 'books',
    loadChildren: () => import('./books/books.routes').then(m => m.BOOKS_ROUTES)
  },
  {
    path: 'my-books',
    loadComponent: () => import('./my-books/my-books.component').then(m => m.MyBooksComponent),
    canActivate: [authGuard]
  },
  {
    path: 'librarian',
    loadChildren: () => import('./librarian/librarian.routes').then(m => m.LIBRARIAN_ROUTES)
  },
  {
    path: '**',
    loadComponent: () => import('./not-found.component').then(m => m.NotFoundComponent)
  }
];

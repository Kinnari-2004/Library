import { Routes } from '@angular/router';
import { librarianGuard } from '../auth/guards/librarian.guard';

export const LIBRARIAN_ROUTES: Routes = [
  { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent), canActivate: [librarianGuard] },
  { path: 'books', loadComponent: () => import('./manage-books/book-list-admin.component').then(m => m.BookListAdminComponent), canActivate: [librarianGuard] },
  { path: 'users', loadComponent: () => import('./manage-users/user-list.component').then(m => m.UserListComponent), canActivate: [librarianGuard] },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

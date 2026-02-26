import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { User } from '../../models/user.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, LoadingSpinnerComponent, ConfirmDialogComponent],
  template: `
    <div class="container">
      <div class="page-header"><h1>Manage Users</h1></div>
      <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>
      <div *ngIf="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>
      <table *ngIf="!loading">
        <thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Role</th><th>Books</th><th>Fines</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let user of users; trackBy: trackById">
            <td>{{ user.fullName }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>
            <td><span class="badge category">{{ user.role | titlecase }}</span></td>
            <td>{{ user.currentBooksCount }}/{{ user.maxBooksAllowed }}</td>
            <td [style.color]="user.totalFines > 0 ? '#c62828' : ''">{{ user.totalFines | currency }}</td>
            <td>
              <span class="badge" [class.available]="user.isActive" [class.unavailable]="!user.isActive">
                {{ user.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td>
              <button class="btn btn-sm" [class.btn-danger]="user.isActive" [class.btn-success]="!user.isActive"
                (click)="toggleActive(user)">{{ user.isActive ? 'Deactivate' : 'Activate' }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class UserListComponent implements OnInit, OnDestroy {
  users: User[] = [];
  loading = true;
  successMsg = '';
  errorMsg = '';
  private destroy$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.loadUsers(); }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadUsers(): void {
    this.loading = true;
    this.http.get<User[]>('http://localhost:3001/api/users').pipe(takeUntil(this.destroy$)).subscribe({
      next: users => { this.users = users; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  toggleActive(user: User): void {
    this.http.put<User>(`http://localhost:3001/api/users/${user.id}`, { isActive: !user.isActive })
      .pipe(takeUntil(this.destroy$)).subscribe({
        next: () => { this.successMsg = `User ${user.isActive ? 'deactivated' : 'activated'}!`; this.loadUsers(); setTimeout(() => this.successMsg = '', 3000); },
        error: err => { this.errorMsg = err.error?.message || 'Failed'; }
      });
  }

  trackById(_: number, user: User): number { return user.id; }
}

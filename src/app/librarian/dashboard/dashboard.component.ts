import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';

interface DashboardStats {
  totalBooks: number;
  totalUsers: number;
  activeIssues: number;
  overdueIssues: number;
  totalFines: number;
  unpaidFines: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe, LoadingSpinnerComponent],
  template: `
    <div class="container">
      <div class="page-header"><h1>Librarian Dashboard</h1></div>
      <div *ngIf="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>
      <app-loading-spinner *ngIf="loading"></app-loading-spinner>
      <div *ngIf="!loading && stats" class="stats-grid">
        <div class="stat-card"><div class="stat-value">{{ stats.totalBooks }}</div><div class="stat-label">Total Books</div></div>
        <div class="stat-card"><div class="stat-value">{{ stats.totalUsers }}</div><div class="stat-label">Total Users</div></div>
        <div class="stat-card"><div class="stat-value">{{ stats.activeIssues }}</div><div class="stat-label">Active Issues</div></div>
        <div class="stat-card" style="border-top:3px solid #c62828"><div class="stat-value" style="color:#c62828">{{ stats.overdueIssues }}</div><div class="stat-label">Overdue</div></div>
        <div class="stat-card"><div class="stat-value">{{ stats.unpaidFines | currency }}</div><div class="stat-label">Unpaid Fines</div></div>
        <div class="stat-card"><div class="stat-value">{{ stats.totalFines | currency }}</div><div class="stat-label">Total Fines</div></div>
      </div>

      <div *ngIf="!loading && overdueIssues.length > 0" class="card" style="margin-top:24px">
        <h2 style="margin-bottom:16px;color:#c62828">Overdue Issues ({{ overdueIssues.length }})</h2>
        <table>
          <thead><tr><th>User</th><th>Book</th><th>Due Date</th><th>Fine</th></tr></thead>
          <tbody>
            <tr *ngFor="let issue of overdueIssues; trackBy: trackById">
              <td>{{ issue?.user?.fullName || issue?.user?.username }}</td>
              <td>{{ issue?.book?.title }}</td>
              <td>{{ issue.dueDate | date:'mediumDate' }}</td>
              <td style="color:#c62828">{{ issue.fineAmount | currency }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats: DashboardStats | null = null;
  overdueIssues: any[] = [];
  loading = true;
  errorMsg = '';
  private destroy$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.http.get<any>('http://localhost:3001/api/stats/dashboard').pipe(takeUntil(this.destroy$)).subscribe({
      next: res => {
        console.log('Dashboard API response:', res);
        // Map all possible field name variants the API might return
        this.stats = {
          totalBooks:    res.totalBooks    ?? res.books        ?? res.bookCount    ?? 0,
          totalUsers:    res.totalUsers    ?? res.users        ?? res.userCount    ?? 0,
          activeIssues:  res.activeIssues  ?? res.issues       ?? res.issueCount   ?? 0,
          overdueIssues: res.overdueIssues ?? res.overdue      ?? res.overdueCount ?? 0,
          totalFines:    res.totalFines    ?? res.fines        ?? 0,
          unpaidFines:   res.unpaidFines   ?? res.pendingFines ?? 0,
        };
        this.loading = false;
      },
      error: err => {
        this.errorMsg = 'Failed to load dashboard stats';
        console.error(err);
        this.loading = false;
      }
    });

    this.http.get<any>('http://localhost:3001/api/stats/reports/overdue').pipe(takeUntil(this.destroy$)).subscribe({
      next: res => {
        console.log('Overdue API response:', res);
        // API may return a bare array or a wrapper like { issues: [] } or { overdueIssues: [] }
        this.overdueIssues = Array.isArray(res)
          ? res
          : (res.issues ?? res.overdueIssues ?? res.data ?? []);
      },
      error: err => { console.error('Overdue report error:', err); }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
  trackById(_: number, item: any): number { return item.id; }
}
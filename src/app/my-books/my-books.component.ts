import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { IssueService } from './issue.service';
import { FineService } from './fine.service';
import { Issue } from '../models/issue.model';
import { FinesResponse } from '../models/fine.model';
import { LoadingSpinnerComponent } from '../shared/loading-spinner.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { DaysUntilPipe } from '../shared/days-until.pipe';
import { OverdueStatusPipe } from '../shared/overdue-status.pipe';

@Component({
  selector: 'app-my-books',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, LoadingSpinnerComponent, ConfirmDialogComponent, DaysUntilPipe, OverdueStatusPipe],
  templateUrl: './my-books.component.html'
})
export class MyBooksComponent implements OnInit, OnDestroy {
  issues: Issue[] = [];
  fines: FinesResponse | null = null;
  loading = false;
  successMsg = '';
  errorMsg = '';
  showConfirm = false;
  confirmMsg = '';
  pendingIssueId: number | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    public auth: AuthService,
    private issueService: IssueService,
    private fineService: FineService
  ) {}

  ngOnInit(): void {
    this.auth.currentUser$.pipe(takeUntil(this.destroy$)).subscribe(user => {
      if (user) this.loadData(user.id);
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadData(userId: number): void {
    this.loading = true;
    this.issueService.getIssuesForUser(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: issues => { this.issues = issues.filter(i => i.status !== 'returned'); this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.fineService.getFinesForUser(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: fines => this.fines = fines,
      error: () => {}
    });
  }

  confirmReturn(issueId: number): void {
    this.pendingIssueId = issueId;
    this.confirmMsg = 'Are you sure you want to return this book?';
    this.showConfirm = true;
  }

  onConfirm(): void {
    this.showConfirm = false;
    if (this.pendingIssueId === null) return;
    this.issueService.returnBook(this.pendingIssueId).pipe(takeUntil(this.destroy$)).subscribe({
      next: res => {
        this.successMsg = res.hasFine ? `Returned! Fine: $${res.fine}` : 'Returned successfully!';
        const user = this.auth.currentUser;
        if (user) this.loadData(user.id);
        setTimeout(() => this.successMsg = '', 4000);
      },
      error: err => { this.errorMsg = err.error?.message || 'Failed to return'; }
    });
    this.pendingIssueId = null;
  }

  onCancel(): void { this.showConfirm = false; this.pendingIssueId = null; }

  onRenew(issueId: number): void {
    this.issueService.renewBook(issueId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = 'Renewed for 7 more days!'; const u = this.auth.currentUser; if (u) this.loadData(u.id); setTimeout(() => this.successMsg = '', 3000); },
      error: err => { this.errorMsg = err.error?.message || 'Cannot renew'; setTimeout(() => this.errorMsg = '', 3000); }
    });
  }

  payFineDirectly(issueId: number): void {
    this.fineService.payFine(issueId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = 'Fine paid!'; const u = this.auth.currentUser; if (u) this.loadData(u.id); setTimeout(() => this.successMsg = '', 3000); },
      error: err => { this.errorMsg = err.error?.message || 'Failed to pay fine'; }
    });
  }

  onPayAll(): void {
    const userId = this.auth.currentUser?.id;
    if (!userId) return;
    this.fineService.payAllFines(userId).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = 'All fines paid!'; this.loadData(userId); setTimeout(() => this.successMsg = '', 3000); },
      error: err => { this.errorMsg = err.error?.message || 'Failed to pay'; }
    });
  }

  trackById(_: number, issue: Issue): number { return issue.id; }
  getStatusClass(issue: Issue): string { return `status-${issue.status}`; }
}
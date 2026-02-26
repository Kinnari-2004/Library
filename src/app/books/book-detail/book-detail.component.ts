import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, switchMap, takeUntil } from 'rxjs';
import { BookService } from '../book.service';
import { IssueService } from '../../my-books/issue.service';
import { AuthService } from '../../auth/auth.service';
import { Book } from '../../models/book.model';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoadingSpinnerComponent, DatePipe],
  templateUrl: './book-detail.component.html'
})
export class BookDetailComponent implements OnInit, OnDestroy {
  book: Book | null = null;
  loading = true;
  errorMsg = '';
  successMsg = '';
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private bookService: BookService,
    private issueService: IssueService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap(params => {
        this.loading = true;
        return this.bookService.getById(Number(params.get('id')));
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: book => { this.book = book; this.loading = false; },
      error: () => { this.errorMsg = 'Book not found'; this.loading = false; }
    });
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  onBorrow(): void {
    if (!this.book) return;
    this.issueService.borrowBook(this.book.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = 'Book borrowed successfully!'; if (this.book) this.book = { ...this.book, availableCopies: this.book.availableCopies - 1 }; },
      error: err => { this.errorMsg = err.error?.message || 'Could not borrow book'; }
    });
  }
}

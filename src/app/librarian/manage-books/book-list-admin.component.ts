import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { BookService } from '../../books/book.service';
import { Book } from '../../models/book.model';
import { BookFormComponent } from './book-form.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';
import { TruncatePipe } from '../../shared/truncate.pipe';

@Component({
  selector: 'app-book-list-admin',
  standalone: true,
  imports: [CommonModule, BookFormComponent, ConfirmDialogComponent, LoadingSpinnerComponent, TruncatePipe],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Manage Books</h1>
        <button class="btn btn-primary" (click)="showForm = true; editBook = null">+ Add Book</button>
      </div>

      <div *ngIf="successMsg" class="alert alert-success">{{ successMsg }}</div>
      <div *ngIf="errorMsg" class="alert alert-danger">{{ errorMsg }}</div>

      <app-book-form *ngIf="showForm" [book]="editBook"
        (saved)="onSave($event)" (cancelled)="showForm = false; editBook = null">
      </app-book-form>

      <app-loading-spinner *ngIf="loading"></app-loading-spinner>

      <table *ngIf="!loading && !showForm">
        <thead><tr><th>Title</th><th>Category</th><th>Copies</th><th>Available</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let book of books; trackBy: trackById">
            <td><strong>{{ book.title }}</strong><br><small style="color:#999">{{ book.body | truncate:60 }}</small></td>
            <td>{{ book.category }}</td>
            <td>{{ book.totalCopies }}</td>
            <td>
              <span class="badge" [class.available]="book.availableCopies > 0" [class.unavailable]="book.availableCopies === 0">
                {{ book.availableCopies }}
              </span>
            </td>
            <td style="display:flex;gap:6px">
              <button class="btn btn-outline btn-sm" (click)="onEdit(book)">Edit</button>
              <button class="btn btn-danger btn-sm" (click)="confirmDelete(book)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>

      <app-confirm-dialog [visible]="showConfirm" [message]="'Delete book: ' + (deleteTarget?.title ?? '') + '?'"
        (confirmed)="onDeleteConfirmed()" (cancelled)="showConfirm = false; deleteTarget = null">
      </app-confirm-dialog>
    </div>
  `
})
export class BookListAdminComponent implements OnInit, OnDestroy {
  books: Book[] = [];
  loading = false;
  showForm = false;
  editBook: Book | null = null;
  showConfirm = false;
  deleteTarget: Book | null = null;
  successMsg = '';
  errorMsg = '';
  private destroy$ = new Subject<void>();

  constructor(private bookService: BookService) {}

  ngOnInit(): void { this.loadBooks(); }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: books => { this.books = books; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  onEdit(book: Book): void { this.editBook = book; this.showForm = true; }

  onSave(data: Partial<Book>): void {
    const op = this.editBook
      ? this.bookService.update(this.editBook.id, data)
      : this.bookService.create(data);
    op.pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.successMsg = this.editBook ? 'Book updated!' : 'Book created!';
        this.showForm = false; this.editBook = null; this.loadBooks();
        setTimeout(() => this.successMsg = '', 3000);
      },
      error: err => { this.errorMsg = err.error?.message || 'Save failed'; }
    });
  }

  confirmDelete(book: Book): void { this.deleteTarget = book; this.showConfirm = true; }

  onDeleteConfirmed(): void {
    if (!this.deleteTarget) return;
    this.bookService.delete(this.deleteTarget.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = 'Book deleted!'; this.showConfirm = false; this.deleteTarget = null; this.loadBooks(); setTimeout(() => this.successMsg = '', 3000); },
      error: err => { this.errorMsg = err.error?.message || 'Cannot delete'; this.showConfirm = false; }
    });
  }

  trackById(_: number, book: Book): number { return book.id; }
}

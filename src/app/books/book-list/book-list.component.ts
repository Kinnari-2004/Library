import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, fromEvent, switchMap, debounceTime, distinctUntilChanged, takeUntil, of } from 'rxjs';
import { BookService } from '../book.service';
import { IssueService } from '../../my-books/issue.service';
import { AuthService } from '../../auth/auth.service';
import { Book } from '../../models/book.model';
import { BookCardComponent } from '../book-card/book-card.component';
import { LoadingSpinnerComponent } from '../../shared/loading-spinner.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [CommonModule, BookCardComponent, LoadingSpinnerComponent],
  templateUrl: './book-list.component.html'
})
export class BookListComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('searchInput') searchInputRef!: ElementRef<HTMLInputElement>;

  books: Book[] = [];
  categories: string[] = [];
  selectedCategory = '';
  loading = false;
  errorMsg = '';
  successMsg = '';
  private destroy$ = new Subject<void>();

  constructor(
    private bookService: BookService,
    private issueService: IssueService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.loadBooks();
    this.bookService.getCategories().pipe(takeUntil(this.destroy$)).subscribe(cats => this.categories = cats);
  }

  ngAfterViewInit(): void {
    fromEvent<Event>(this.searchInputRef.nativeElement, 'input').pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(e => {
        const q = (e.target as HTMLInputElement).value.trim();
        if (!q) { this.loadBooks(); return of(null); }
        this.loading = true;
        return this.bookService.search(q);
      }),
      takeUntil(this.destroy$)
    ).subscribe({
      next: books => { if (books) { this.books = books; this.loading = false; } },
      error: () => { this.loading = false; }
    });
    this.searchInputRef.nativeElement.focus();
  }

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  loadBooks(): void {
    this.loading = true;
    this.bookService.getAll().pipe(takeUntil(this.destroy$)).subscribe({
      next: books => { this.books = books; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to load books'; this.loading = false; }
    });
  }

  onCategoryChange(cat: string): void {
    this.selectedCategory = cat;
    this.loading = true;
    if (!cat) { this.loadBooks(); return; }
    this.bookService.getByCategory(cat).pipe(takeUntil(this.destroy$)).subscribe({
      next: books => { this.books = books; this.loading = false; },
      error: () => { this.errorMsg = 'Failed to filter'; this.loading = false; }
    });
  }

  onClearSearch(): void {
    if (this.searchInputRef) this.searchInputRef.nativeElement.value = '';
    this.selectedCategory = '';
    this.loadBooks();
  }

  onBorrow(book: Book): void {
    if (!this.auth.isLoggedIn) return;
    this.issueService.borrowBook(book.id).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => { this.successMsg = `"${book.title}" borrowed!`; this.loadBooks(); setTimeout(() => this.successMsg = '', 3000); },
      error: err => { this.errorMsg = err.error?.message || 'Could not borrow'; setTimeout(() => this.errorMsg = '', 3000); }
    });
  }

  trackById(_: number, book: Book): number { return book.id; }
  trackByString(_: number, val: string): string { return val; }
}
import { Component, Input, Output, EventEmitter, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card">
      <h2>{{ book ? 'Edit Book' : 'Add New Book' }}</h2>
      <form [formGroup]="bookForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Title *</label>
          <input formControlName="title" type="text" placeholder="Book title">
          <div class="error-msg" *ngIf="f['title'].touched && f['title'].invalid">Title is required.</div>
        </div>
        <div class="form-group">
          <label>Description *</label>
          <textarea formControlName="body" rows="3" placeholder="Book description"></textarea>
          <div class="error-msg" *ngIf="f['body'].touched && f['body'].invalid">Description is required.</div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div class="form-group">
            <label>ISBN</label>
            <input formControlName="isbn" type="text" placeholder="ISBN">
          </div>
          <div class="form-group">
            <label>Category</label>
            <input formControlName="category" type="text" placeholder="Category">
          </div>
          <div class="form-group">
            <label>Published Year</label>
            <input formControlName="publishedYear" type="number" placeholder="e.g. 2020">
          </div>
          <div class="form-group">
            <label>Total Copies *</label>
            <input formControlName="totalCopies" type="number" min="1">
            <div class="error-msg" *ngIf="f['totalCopies'].touched && f['totalCopies'].invalid">Must be at least 1.</div>
          </div>
        </div>
        <div style="display:flex;gap:12px;margin-top:8px">
          <button type="submit" class="btn btn-primary" [disabled]="bookForm.invalid">
            {{ book ? 'Update Book' : 'Create Book' }}
          </button>
          <button type="button" class="btn btn-secondary" (click)="cancelled.emit()">Cancel</button>
        </div>
      </form>
    </div>
  `
})
export class BookFormComponent implements OnInit, OnChanges {
  @Input() book: Book | null = null;
  @Output() saved = new EventEmitter<Partial<Book>>();
  @Output() cancelled = new EventEmitter<void>();

  bookForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.bookForm = this.fb.group({
      title: ['', Validators.required],
      body: ['', Validators.required],
      isbn: [''],
      category: [''],
      publishedYear: [new Date().getFullYear()],
      totalCopies: [1, [Validators.required, Validators.min(1)]]
    });
    if (this.book) this.bookForm.patchValue(this.book);
  }

  ngOnChanges(): void {
    if (this.bookForm && this.book) this.bookForm.patchValue(this.book);
    if (this.bookForm && !this.book) this.bookForm.reset({ publishedYear: new Date().getFullYear(), totalCopies: 1 });
  }

  get f() { return this.bookForm.controls; }

  onSubmit(): void {
    if (this.bookForm.invalid) return;
    this.saved.emit(this.bookForm.value);
  }
}

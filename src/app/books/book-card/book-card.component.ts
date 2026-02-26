import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Book } from '../../models/book.model';
import { HighlightDirective } from '../../shared/highlight.directive';
import { TruncatePipe } from '../../shared/truncate.pipe';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [CommonModule, RouterLink, HighlightDirective, TruncatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './book-card.component.html'
})
export class BookCardComponent {
  @Input() book!: Book;
  @Input() showBorrowBtn = false;
  @Output() borrowClicked = new EventEmitter<Book>();

  get isAvailable(): boolean { return this.book.availableCopies > 0; }

  onBorrow(e: Event): void {
    e.stopPropagation();
    this.borrowClicked.emit(this.book);
  }
}

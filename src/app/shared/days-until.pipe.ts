import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'daysUntil', standalone: true, pure: true })
export class DaysUntilPipe implements PipeTransform {
  transform(dateStr: string): string {
    const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
    if (days < 0) return `${Math.abs(days)} day${Math.abs(days) !== 1 ? 's' : ''} overdue`;
    if (days === 0) return 'Due today';
    return `${days} day${days !== 1 ? 's' : ''} remaining`;
  }
}

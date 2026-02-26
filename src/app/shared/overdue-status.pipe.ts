import { Pipe, PipeTransform } from '@angular/core';
import { Issue } from '../models/issue.model';

@Pipe({ name: 'overdueStatus', standalone: true, pure: true })
export class OverdueStatusPipe implements PipeTransform {
  transform(issue: Issue): string {
    if (issue.status === 'returned') return 'Returned';
    if (issue.status === 'overdue') return 'Overdue';
    return 'Active';
  }
}

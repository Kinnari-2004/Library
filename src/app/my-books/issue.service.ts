import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Issue } from '../models/issue.model';

const API = 'http://localhost:3001/api/issues';

@Injectable({ providedIn: 'root' })
export class IssueService {
  constructor(private http: HttpClient) {}

  borrowBook(bookId: number): Observable<{ message: string; issue: Issue; book: { id: number; title: string } }> {
    return this.http.post<{ message: string; issue: Issue; book: { id: number; title: string } }>(API, { bookId });
  }

  getMyIssues(): Observable<Issue[]> {
    return this.http.get<Issue[]>(API);
  }

  getIssuesForUser(userId: number): Observable<Issue[]> {
    return this.http.get<Issue[]>(`${API}/user/${userId}`);
  }

  returnBook(issueId: number): Observable<{ message: string; issue: Issue; fine: number; hasFine: boolean }> {
    return this.http.put<{ message: string; issue: Issue; fine: number; hasFine: boolean }>(`${API}/${issueId}/return`, {});
  }

  renewBook(issueId: number): Observable<{ message: string; issue: Issue }> {
    return this.http.put<{ message: string; issue: Issue }>(`${API}/${issueId}/renew`, {});
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FinesResponse, PayFineResponse, FinePreview } from '../models/fine.model';

const API = 'http://localhost:3001/api/fines';

@Injectable({ providedIn: 'root' })
export class FineService {
  constructor(private http: HttpClient) {}

  getFinesForUser(userId: number): Observable<FinesResponse> {
    return this.http.get<FinesResponse>(`${API}/user/${userId}`);
  }

  payFine(issueId: number): Observable<PayFineResponse> {
    return this.http.post<PayFineResponse>(`${API}/${issueId}/pay`, {});
  }

  payAllFines(userId: number): Observable<PayFineResponse> {
    return this.http.post<PayFineResponse>(`${API}/user/${userId}/pay-all`, {});
  }

  calculateFine(issueId: number): Observable<FinePreview> {
    return this.http.get<FinePreview>(`${API}/calculate/${issueId}`);
  }
}

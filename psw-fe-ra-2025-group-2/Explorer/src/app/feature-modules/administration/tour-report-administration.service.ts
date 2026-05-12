import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TourReport } from '../tour-execution/model/tour-report.model';

@Injectable({
  providedIn: 'root'
})
export class TourReportAdministrationService {
  private readonly baseUrl = environment.apiHost + 'administration/tour-report';

  constructor(private http: HttpClient) { }

  getPendingReports(): Observable<TourReport[]> {
    return this.http.get<TourReport[]>(this.baseUrl);
  }

  acceptReport(reportId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/accept/${reportId}`, {});
  }

  rejectReport(reportId: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/reject/${reportId}`, {});
  }
}

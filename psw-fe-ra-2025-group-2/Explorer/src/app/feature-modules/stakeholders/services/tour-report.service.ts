import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {environment} from 'src/env/environment';
import { TourReport } from '../../tour-execution/model/tour-report.model';


@Injectable({
  providedIn: 'root'
})
export class TourReportService {
  private readonly baseUrl = environment.apiHost + 'tourist/tour-report';

  constructor(private http: HttpClient) { }

  createReport(report: TourReport): Observable<TourReport> {
    return this.http.post<TourReport>(this.baseUrl, report);
  }
}

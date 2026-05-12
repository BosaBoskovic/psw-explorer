import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, take } from 'rxjs';
import { MeetupDto } from '../models/meetup.model';
import { environment } from '../../../../env/environment';

@Injectable({
  providedIn: 'root'
})
export class MeetupService {

  private baseUrl = `${environment.apiHost}meetups`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<MeetupDto[]> {
    return this.http.get<MeetupDto[]>(this.baseUrl);
  }

  getById(id: number): Observable<MeetupDto> {
    return this.http.get<MeetupDto>(`${this.baseUrl}/${id}`);
  }

  getPaged(page?: number, pageSize?: number, q?: string): Observable<MeetupDto[]> {
    let params = new HttpParams();

    if (page != null) params = params.set('page', String(page));
    if (pageSize != null) params = params.set('pageSize', String(pageSize));
    if (q) params = params.set('q', q);

    return this.http.get<MeetupDto[]>(this.baseUrl, { params });
  }

  getMine(): Observable<MeetupDto[]> {
    return this.http.get<MeetupDto[]>(`${this.baseUrl}/mine`);
  }

  create(dto: MeetupDto): Observable<MeetupDto> {
    return this.http.post<MeetupDto>(this.baseUrl, dto);
  }

  update(id: number, dto: MeetupDto): Observable<MeetupDto> {
    return this.http.put<MeetupDto>(`${this.baseUrl}/${id}`, dto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

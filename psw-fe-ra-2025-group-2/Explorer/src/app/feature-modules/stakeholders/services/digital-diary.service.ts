import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/environment';
import { DigitalDiary } from '../model/digital-diary.model';

@Injectable({
  providedIn: 'root'
})
export class DigitalDiaryService {
  private readonly baseUrl = `${environment.apiHost}tourist/diaries`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<DigitalDiary[]> {
    return this.http.get<DigitalDiary[]>(this.baseUrl);
  }

  getById(id: number): Observable<DigitalDiary> {
    return this.http.get<DigitalDiary>(`${this.baseUrl}/${id}`);
  }

  create(diary: Omit<DigitalDiary, 'id'>): Observable<DigitalDiary> {
    return this.http.post<DigitalDiary>(this.baseUrl, diary);
  }

  update(id: number, diary: Omit<DigitalDiary, 'id' | 'ownerId'>): Observable<DigitalDiary> {
    return this.http.put<DigitalDiary>(`${this.baseUrl}/${id}`, diary);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
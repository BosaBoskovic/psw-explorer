import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Bundle, CreateBundleDto, UpdateBundleDto } from '../models/bundles.model';

@Injectable({
  providedIn: 'root'
})
export class BundleService {
  private apiUrl = environment.apiHost + 'author/bundles';

  constructor(private http: HttpClient) {}

  getMyBundles(): Observable<Bundle[]> {
    return this.http.get<Bundle[]>(this.apiUrl);
  }

  getById(id: number): Observable<Bundle> {
    return this.http.get<Bundle>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateBundleDto): Observable<Bundle> {
    return this.http.post<Bundle>(this.apiUrl, dto);
  }

  update(id: number, dto: UpdateBundleDto): Observable<Bundle> {
    return this.http.put<Bundle>(`${this.apiUrl}/${id}`, dto);
  }

  publish(id: number): Observable<Bundle> {
    return this.http.put<Bundle>(`${this.apiUrl}/${id}/publish`, {});
  }

  archive(id: number): Observable<Bundle> {
    return this.http.post<Bundle>(`${this.apiUrl}/${id}/archive`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
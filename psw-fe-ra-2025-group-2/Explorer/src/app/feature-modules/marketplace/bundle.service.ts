import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Bundle } from './model/bundle.model';

@Injectable({
  providedIn: 'root'
})
export class BundleService {

  private apiUrl = environment.apiHost + 'tourist/bundles';

  constructor(private http: HttpClient) {}

  getPublished(): Observable<Bundle[]> {
    return this.http.get<Bundle[]>(this.apiUrl);
  }

  getById(id: number): Observable<Bundle> {
    return this.http.get<Bundle>(`${this.apiUrl}/${id}`);
  }
}

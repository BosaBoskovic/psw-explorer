import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { AppRating } from './model/app-rating.model';

export interface PagedResult<T> {
  results: T[];
  totalCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class AppRatingService {

  constructor(private http: HttpClient) { }

  getAppRatings(page: number, pageSize: number): Observable<PagedResult<AppRating>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<PagedResult<AppRating>>(environment.apiHost + 'app-ratings', { params });
  }

  addAppRating(rating: AppRating): Observable<AppRating> {
    return this.http.post<AppRating>(`${environment.apiHost}app-ratings`, rating);
  }

updateAppRating(rating: AppRating): Observable<AppRating> {
  return this.http.put<AppRating>(`${environment.apiHost}app-ratings/${rating.id}`, rating);
}

  deleteAppRating(id: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiHost}app-ratings/${id}`);
  }

  getUserRating(): Observable<AppRating[]> {
    return this.http.get<AppRating[]>(environment.apiHost + 'app-ratings/my-rating');
  }
}
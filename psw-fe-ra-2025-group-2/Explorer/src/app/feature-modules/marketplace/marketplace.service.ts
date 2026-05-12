import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TourFilterDto } from './model/tour-filter.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Tour } from '../tour-authoring/models/tour.model';

@Injectable({
  providedIn: 'root'
})
export class MarketplaceService {

  private apiUrl = environment.apiHost + 'author/tours';
  private searchApiUrl = environment.apiHost + 'tours/search';
  private touristToursUrl = environment.apiHost + 'tourist/tours';
  
  constructor(private http: HttpClient) { }

  getToursByRange(
    lat: number,
    lon: number,
    range: number,
    page: number,
    pageSize: number
  ): Observable<any>{
    return this.http.get<any>(
    `${this.apiUrl}/search/${lat}/${lon}/${range}?page=${page}&pageSize=${pageSize}`
  );
  }

  filterTours(filter: TourFilterDto): Observable<PagedResults<any>> {
    return this.http.post<PagedResults<any>>(`${this.searchApiUrl}/filter`, filter);
  }

   getTourById(id: number): Observable<Tour> {
    return this.http.get<Tour>(`${this.touristToursUrl}/${id}`);
  }

  getTrendingTours(): Observable<Tour[]> {
    return this.http.get<Tour[]>(`${this.touristToursUrl}/trending`);
  }
}

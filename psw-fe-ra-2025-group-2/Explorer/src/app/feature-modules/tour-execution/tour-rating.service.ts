import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from 'src/env/environment';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { TourReview, Tour } from '../tour-authoring/models/tour.model';

@Injectable({
  providedIn: 'root'
})
export class TourReviewService {

  constructor(private http: HttpClient) { }

  getReviews(tourId: number, page: number = 0, size: number = 5): Observable<PagedResults<TourReview>> {
    return this.http.get<Tour>(environment.apiHost + 'tourist/tours/' + tourId).pipe(
      map((tour: Tour) => {
        const reviews = tour.reviews || [];
        return {
          results: reviews,
          totalCount: reviews.length
        };
      })
    );
  }

  addReview(review: TourReview): Observable<TourReview> {
    return this.http.post<TourReview>(environment.apiHost + 'tourist/tours/rate', review);
  }

  updateReview(review: TourReview): Observable<TourReview> {
    return this.http.put<TourReview>(environment.apiHost + 'tourist/tours/rate', review);
  }

  deleteReview(tourId: number): Observable<any> {
    return this.http.delete(environment.apiHost + 'tourist/tours/reviews/' + tourId);
  }
}
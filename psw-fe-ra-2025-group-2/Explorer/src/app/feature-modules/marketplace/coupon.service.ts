import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from 'src/env/environment';
import { Coupon, CouponCreateDto } from './model/coupon.model';

@Injectable({
  providedIn: 'root'
})
export class CouponService {
  private apiUrl = environment.apiHost + 'author/coupons';
  private publicApiUrl = environment.apiHost + 'tourist/coupons';

  constructor(private http: HttpClient) {}

  getAll(tourId?: number): Observable<Coupon[]> {
    const url = tourId 
      ? `${this.apiUrl}?tourId=${tourId}`
      : this.apiUrl;
    
    return this.http.get<Coupon[]>(url).pipe(
      catchError(this.handleError)
    );
  }

  create(dto: CouponCreateDto): Observable<Coupon> {
    return this.http.post<Coupon>(this.apiUrl, dto).pipe(
      catchError(this.handleError)
    );
  }

  update(code: string, dto: CouponCreateDto): Observable<Coupon> {
    return this.http.put<Coupon>(`${this.apiUrl}/${code}`, dto).pipe(
      catchError(this.handleError)
    );
  }

  delete(code: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${code}`).pipe(
      catchError(this.handleError)
    );
  }

  getByCode(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.apiUrl}/${code}`).pipe(
      catchError(this.handleError)
    );
  }

  validateCoupon(code: string): Observable<Coupon> {
    return this.http.get<Coupon>(`${this.publicApiUrl}/validate/${code}`).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: any) {
    let errorMessage = 'An error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.error && typeof error.error === 'string') {
      errorMessage = error.error;
    } else if (error.status === 400) {
      errorMessage = 'Invalid coupon data';
    } else if (error.status === 404) {
      errorMessage = 'Coupon not found';
    } else if (error.status === 403) {
      errorMessage = 'You do not have permission to modify this coupon';
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
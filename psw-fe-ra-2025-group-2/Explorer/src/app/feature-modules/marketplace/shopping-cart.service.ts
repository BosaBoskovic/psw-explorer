import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';
import { environment } from 'src/env/environment';
import { ShoppingCart } from './model/shopping-cart.model';
import { TourPurchaseToken } from './model/tour-purchase-token.model';

@Injectable({
  providedIn: 'root'
})
export class ShoppingCartService {
  private cartItemCountSubject = new BehaviorSubject<number>(0);
  cartItemCount$ = this.cartItemCountSubject.asObservable();

  constructor(private http: HttpClient) {
    this.refreshCartCount();
  }

  getCart(): Observable<ShoppingCart> {
    return this.http.get<ShoppingCart>(`${environment.apiHost}shopping-cart`).pipe(
      tap(cart => this.cartItemCountSubject.next(cart.items?.length || 0)),
      catchError(this.handleError)
    );
  }

  addItem(tourId: number): Observable<ShoppingCart> {
    return this.http.post<ShoppingCart>(`${environment.apiHost}shopping-cart/items`, { tourId }).pipe(
      tap(cart => this.cartItemCountSubject.next(cart.items?.length || 0)),
      catchError(this.handleError)
    );
  }

  addBundle(bundleId: number): Observable<any> {
    return this.http.post(`${environment.apiHost}shopping-cart/bundles?bundleId=${bundleId}`, {})
    .pipe(
      tap(() => this.refreshCartCount()),
      catchError(this.handleError));
  }


  removeItem(itemId: number): Observable<ShoppingCart> {
    return this.http.delete<ShoppingCart>(`${environment.apiHost}shopping-cart/items/${itemId}`).pipe(
      tap(cart => this.cartItemCountSubject.next(cart.items?.length || 0)),
      catchError(this.handleError)
    );
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(`${environment.apiHost}shopping-cart`).pipe(
      tap(() => this.cartItemCountSubject.next(0)),
      catchError(this.handleError)
    );
  }

  checkout(couponCode?: string): Observable<TourPurchaseToken[]> {
    return this.http.post<TourPurchaseToken[]>( `${environment.apiHost}shopping-cart/purchase`, { couponCode }).pipe(
      tap(() => this.cartItemCountSubject.next(0)),
      catchError(this.handleError)
    );
  }

  refreshCartCount(): void {
    this.getCart().subscribe({
      next: (cart) => this.cartItemCountSubject.next(cart.items?.length || 0),
      error: () => this.cartItemCountSubject.next(0)
    });
  }

  private handleError(error: any) {
    let errorMessage = 'An error occurred, please try again';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.error && typeof error.error === 'string') {
      errorMessage = error.error;
    } else if (error.status === 400) {
      if (error.error?.includes && error.error.includes('already in cart')) {
        errorMessage = 'The tour is already in the cart.';
      } else if (error.error?.includes && error.error.includes('not available')) {
        errorMessage = 'The tour is not available for purchase.';
      }
    } else if (error.status === 404) {
      errorMessage = 'Resource not found.';
    } else if (error.status === 401) {
      errorMessage = 'You are not logged in.';
    }
    
    return throwError(() => new Error(errorMessage));
  }
}
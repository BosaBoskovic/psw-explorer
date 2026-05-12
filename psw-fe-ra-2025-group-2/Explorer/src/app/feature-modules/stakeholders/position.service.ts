import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from 'src/env/environment';

export interface TouristPositionDto {
  touristId: number;
  latitude: number;
  longitude: number;
}

@Injectable({
  providedIn: 'root'
})
export class PositionService {
  private baseUrl = environment.apiHost + 'tourist/position';

  // BehaviorSubject to broadcast current position to listeners
  private positionSubject = new BehaviorSubject<TouristPositionDto | null>(null);
  public position$ = this.positionSubject.asObservable();

  constructor(private http: HttpClient) { }

  getPositionByTouristId(touristId: number): Observable<TouristPositionDto> {
    return this.http.get<TouristPositionDto>(`${this.baseUrl}/${touristId}`).pipe(
      tap(pos => this.positionSubject.next(pos))
    );
  }

  updatePosition(touristId: number, position: TouristPositionDto): Observable<TouristPositionDto> {
    return this.http.post<TouristPositionDto>(`${this.baseUrl}/${touristId}`, position).pipe(
      tap(pos => this.positionSubject.next(pos))
    );
  }

  // Local setter for demo usage without backend call
  setLocalPosition(position: TouristPositionDto | null): void {
    this.positionSubject.next(position);
  }
}
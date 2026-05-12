import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, of, map, forkJoin } from 'rxjs';
import { environment } from 'src/env/environment';
import { Tour, TourStatus } from '../models/tour.model';
import { KeyPoint } from '../models/key-point.model';
import { TourStatisticsResponse, TourStatistics, KeyPointEncounterStatistics } from '../models/tour-statistics.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourEquipmentItem } from '../models/tour-equipment-item.model';
import { PublishedTourPreview } from '../models/published-tour-preview.model';
import { shareReplay } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { Encounter } from '../models/encounter.model';

@Injectable({
  providedIn: 'root'
})
export class TourService {
  private base = environment.apiHost + 'author/tours';

  private allEquipmentCache$?: Observable<TourEquipmentItem[]>;

  constructor(private http: HttpClient, private authService: AuthService){}

  getTours(): Observable<Tour[]> {
    const user = this.authService.user$.getValue();
    if (user.id == 0) {
      return of([]); 
    }

    return this.http.get<Tour[]>(`${this.base}?authorId=${user.id}`);
  }

  getTour(id: number): Observable<Tour>{
    return this.http.get<Tour>(`${this.base}/${id}`);
  }

  getTourForCurrentUser(id: number, authorId: number): Observable<Tour> {
    return this.http.get<Tour>(`${this.base}/${id}?authorId=${authorId}`);
  }

  getTourForEdit(id: number, authorId: number): Observable<Tour> {
    return this.http.get<Tour>(`${this.base}/${id}?authorId=${authorId}`);
  }

  getTourPublic(id: number): Observable<Tour> {
    return this.http.get<Tour>(environment.apiHost + 'tourist/tours/' + id);
  }

  createTour(payload: Partial<Tour>): Observable<Tour>{
    return this.http.post<Tour>(this.base, payload);
  }

  updateTour(id: number, payload: Partial<Tour>): Observable<Tour>{
    return this.http.put<Tour>(`${this.base}/${id}`, payload);
  }

  deleteTour(id:number): Observable<void>{
    return this.http.delete<void>(`${this.base}/${id}`);
  }

  archiveTour(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/archive`, {});
  }

  reactivateTour(id: number): Observable<void> {
    return this.http.post<void>(`${this.base}/${id}/reactivate`, {});
  }

  // KeyPoint operations
  getKeyPoints(tourId: number): Observable<KeyPoint[]> {
    const tour = this.getTour(tourId);
    return tour.pipe(
      switchMap(t => of(t.keyPoints || []))
    );
  }

  createKeyPoint(tourId: number, keyPoint: KeyPoint): Observable<KeyPoint> {
    return this.http.post<KeyPoint>(`${this.base}/${tourId}/keypoints`, keyPoint);
  }

  updateKeyPoint(tourId: number, ordinalNo: number, keyPoint: KeyPoint): Observable<KeyPoint> {
    return this.http.put<KeyPoint>(`${this.base}/${tourId}/keypoints/${ordinalNo}`, keyPoint);
  }

  deleteKeyPoint(tourId: number, ordinalNo: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${tourId}/keypoints/${ordinalNo}`);
  }
  
  publishTour(tourId: number): Observable<void> {
    return this.http.put<void>(`${this.base}/${tourId}/publish`, {});
  }
  
  // Equipment operations
  getEquipmentForTour(tourId: number): Observable<TourEquipmentItem[]> {
    return this.http.get<TourEquipmentItem[]>(`${this.base}/${tourId}/equipment`);
  }

  updateEquipmentForTour(tourId: number, equipmentIds: number[]): Observable<void> {
    return this.http.put<void>(`${this.base}/${tourId}/equipment`, { equipmentIds });
  }

  getAllEquipmentForAuthor(): Observable<TourEquipmentItem[]> {
    if (!this.allEquipmentCache$) {
      this.allEquipmentCache$ = this.http
        .get<TourEquipmentItem[]>(`${this.base}/equipment`)
        .pipe(shareReplay(1));
    }
    return this.allEquipmentCache$;
  }

  invalidateEquipmentCache(): void {
    this.allEquipmentCache$ = undefined;
  }

  getPublishedToursForTourist(page: number, pageSize: number): Observable<PagedResults<PublishedTourPreview>> {
    return this.http.get<PagedResults<PublishedTourPreview>>(
      `${environment.apiHost}tourist/tours/published?page=${page}&pageSize=${pageSize}`
    );
  }

uploadKeyPointImages(tourId: number, ordinalNo: number, files: File[]): Observable<any> {
  const formData = new FormData();
  for (const f of files) {
    formData.append('files', f);
  }
  return this.http.post(`${this.base}/${tourId}/keypoints/${ordinalNo}/images`, formData);
}

setTourCoverImage(tourId: number, url: string): Observable<void> {
  return this.http.put<void>(`${this.base}/${tourId}/cover-image`, { url });
}

deleteKeyPointImage(tourId: number, ordinalNo: number, imageId: number) {
  return this.http.delete<void>(`${this.base}/${tourId}/keypoints/${ordinalNo}/images/${imageId}`);
}
  getPublishedToursWithFilters(params: any): Observable<PagedResults<PublishedTourPreview>> {
    return this.http.get<PagedResults<PublishedTourPreview>>(
      `${environment.apiHost}tourist/tours/published`,
      { params }
    );
  }

  getPublishedToursForAuthor(): Observable<Tour[]> {
    return this.getTours().pipe(
      map(tours => tours.filter(t => 
        t.status === TourStatus.Published || 
        (t.status as any) === 'Published' || 
        (t.status as any) === 1
      ))
    );
  }

  // Encounter operations
  getActiveEncounters(): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(`${environment.apiHost}encounters/active`);
  }

  createEncounterFromKeyPoint(
    tourId: number, 
    keyPointOrdinalNo: number, 
    encounterDto: Partial<Encounter>
  ): Observable<Encounter> {
    return this.http.post<Encounter>(
      `${this.base}/${tourId}/keypoints/${keyPointOrdinalNo}/encounter`,
      encounterDto
    );
  }

  getPublicToursByIds(ids: number[]): Observable<Tour[]> {
    if (!ids || ids.length === 0) return of([]);

    const unique = Array.from(new Set(ids));
    return forkJoin(unique.map(id => this.getTourPublic(id)));
  }

  // Image upload
  uploadKeyPointImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<string>(
      `${environment.apiHost}author/tours/keypoints/upload-image`,
      formData,
      { responseType: 'text' as 'json' }
    );
  }

  getUsedEncounterIds(): Observable<number[]> {
    return this.http.get<number[]>(environment.apiHost + 'author/tours/used-encounters');
  }

  getMyTours() {
    return this.http.get<any[]>(`${environment.apiHost}tourist/tours/mine-tour`);
  }

  // Tour Statistics
  getTourStatistics(): Observable<TourStatisticsResponse> {
    return this.http.get<TourStatisticsResponse>(`${environment.apiHost}author/tour-statistics`);
  }

  getTourStatisticsById(tourId: number): Observable<TourStatistics> {
    return this.http.get<TourStatistics>(`${environment.apiHost}author/tour-statistics/${tourId}`);
  }

  getKeyPointEncounterStatistics(tourId: number): Observable<KeyPointEncounterStatistics> {
    return this.http.get<KeyPointEncounterStatistics>(
      `${environment.apiHost}author/tour-statistics/${tourId}/keypoints-encounters`
    );
  }
}
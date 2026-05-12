import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ClubBadgeAwardResult {
  clubId: number;
  totalXp: number;
  addedBadges: number;
  currentMilestones: number[];
}

@Injectable({ providedIn: 'root' })
export class ClubBadgesService {
  private readonly api = 'https://localhost:44333/api/tourist/clubs';
  constructor(private http: HttpClient) {}

getBadges(clubId: number): Observable<number[]> {
  return this.http.get<number[]>(`${this.api}/${clubId}/badges`);
}
recalculate(clubId: number, stepXp = 500): Observable<ClubBadgeAwardResult> {
  return this.http.post<ClubBadgeAwardResult>(
    `${this.api}/${clubId}/badges/recalculate?stepXp=${stepXp}`,
    {}
  );
}

}

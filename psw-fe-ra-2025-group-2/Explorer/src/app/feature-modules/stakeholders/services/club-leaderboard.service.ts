import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { ClubLeaderboardRow, ClubLeaderboardClubRow } from '../model/club-leaderboard.model';

@Injectable({ providedIn: 'root' })
export class ClubLeaderboardService {
  constructor(private http: HttpClient) {}

  getLeaderboard(clubId: number): Observable<ClubLeaderboardRow[]> {
    return this.http.get<ClubLeaderboardRow[]>(
      `${environment.apiHost}clubs/${clubId}/leaderboard`
    );
  }

  getClubsLeaderboard(): Observable<ClubLeaderboardClubRow[]> {
    return this.http.get<ClubLeaderboardClubRow[]>(
      `${environment.apiHost}clubs/leaderboard`
    );
  }
}


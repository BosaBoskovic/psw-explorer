import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { UserRewardDto, LevelRewardDto, RedeemCouponRequestDto } from './models/rewards.model';

@Injectable({
  providedIn: 'root'
})
export class RewardService {
  private baseUrl = environment.apiHost + 'reward';

  constructor(private http: HttpClient) {}

  getAllLevelRewards(): Observable<LevelRewardDto[]> {
    return this.http.get<LevelRewardDto[]>(`${this.baseUrl}/levels`);
  }

  getRewardForLevel(level: number): Observable<LevelRewardDto> {
    return this.http.get<LevelRewardDto>(`${this.baseUrl}/level/${level}`);
  }

  getUserRewards(userId: number): Observable<UserRewardDto[]> {
    return this.http.get<UserRewardDto[]>(`${this.baseUrl}/user/${userId}`);
  }

  redeemCoupon(request: RedeemCouponRequestDto): Observable<string> {
    return this.http.post<string>(`${this.baseUrl}/redeem`, request);
  }
}
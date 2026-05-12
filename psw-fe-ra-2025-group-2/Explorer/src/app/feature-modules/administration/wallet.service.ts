import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface TouristBasic {
  id: number;
  username: string;
}

@Injectable({
  providedIn: 'root'
})
export class WalletService {
  private apiUrl = environment.apiHost + 'wallet';

  constructor(private http: HttpClient) {}

  getBalance(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/balance`);
  }

  adminDeposit(touristId: number, amount: number): Observable<string> {
    return this.http.post(
      `${this.apiUrl}/${touristId}/deposit`, 
      { amount },
      { responseType: 'text' }
    );
  }
  getTourists(query?: string): Observable<TouristBasic[]> {
    return this.http.get<TouristBasic[]>(`${this.apiUrl}/tourists`, {
      params: query ? { query } : {}
    });
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface PaymentRecordDto {
  id: number;
  touristId: number;
  tourId: number;
  price: number;
  createdAt: string; 
}

@Injectable({
  providedIn: 'root'
})
export class PaymentRecordService {

  private baseUrl = `${environment.apiHost}payment-records`;

  constructor(private http: HttpClient) {}

  // GET /api/payment-records/mine 
  getMine(): Observable<PaymentRecordDto[]> {
    return this.http.get<PaymentRecordDto[]>(`${this.baseUrl}/mine`);
  }

  // GET /api/payment-records/{id}
  getMineById(id: number): Observable<PaymentRecordDto> {
    return this.http.get<PaymentRecordDto>(`${this.baseUrl}/${id}`);
  }
}

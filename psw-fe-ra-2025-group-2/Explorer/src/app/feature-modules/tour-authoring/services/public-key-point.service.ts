import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import {
  PublicKeyPointRequestDto,
  SubmitKeyPointRequestDto,
  RejectRequestDto
} from '../models/public-key-point.model';

@Injectable({
  providedIn: 'root'
})
export class PublicKeyPointService {
  private readonly baseUrl = environment.apiHost.replace(/\/$/, ''); // ⭐ DODAJ OVO - uklanja trailing slash

  constructor(private http: HttpClient) {}
  submitKeyPointRequest(request: SubmitKeyPointRequestDto): Observable<PublicKeyPointRequestDto> {
    return this.http.post<PublicKeyPointRequestDto>(
      `${this.baseUrl}/author/public-key-points/submit`,
      request
    );
  }

  
  getMyRequests(): Observable<PublicKeyPointRequestDto[]> {
    return this.http.get<PublicKeyPointRequestDto[]>(
      `${this.baseUrl}/author/public-key-points/my-requests`
    );
  }

  
  getPendingRequests(): Observable<PublicKeyPointRequestDto[]> {
    return this.http.get<PublicKeyPointRequestDto[]>(
      `${this.baseUrl}/admin/public-key-point-requests/pending`
    );
  }

  
  approveRequest(requestId: number): Observable<PublicKeyPointRequestDto> {
    return this.http.put<PublicKeyPointRequestDto>(
      `${this.baseUrl}/admin/public-key-point-requests/${requestId}/approve`,
      {}
    );
  }

 
  rejectRequest(requestId: number, reason?: string): Observable<PublicKeyPointRequestDto> {
    const body: RejectRequestDto = { reason };
    return this.http.put<PublicKeyPointRequestDto>(
      `${this.baseUrl}/admin/public-key-point-requests/${requestId}/reject`,
      body
    );
  }
}
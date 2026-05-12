import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface KeyPointDto {
    id: number;
    ordinalNo: number;
    name: string;
    description: string;
    latitude: number;
    longitude: number;
    imageUrl: string;
    secretText?: string;
    encounterId?: number;        
    isEncounterRequired?: boolean; 
}

export interface TourExecutionDto {
  id: number;
  tourId: number;
  touristId: number;
  keyPointData: KeyPointDto[];
  completedPercentage: number;
  lastActivity: string;
}

export interface PositionDto {
  latitude: number;
  longitude: number;
}

export interface KeyPointVisitResponseDto {
  isNewVisit: boolean;
  keyPointOrdinal: number | null;
}
// tour-execution.service.ts - Add these interfaces and method

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface TourChatRequest {
  executionId: number;
  message: string;
  conversationHistory: ChatMessage[];
}

export interface TourChatResponse {
  response: string;
  timestamp: Date;
  success: boolean;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class TourExecutionService {
  
  private baseUrl = `${environment.apiHost}tourist/tour-execution`;

  constructor(private http: HttpClient) {}

  getExecutionData(executionId: number): Observable<TourExecutionDto> {
    return this.http.post<TourExecutionDto>(`${this.baseUrl}/data/${executionId}`, {});
  }

  getExecution(tourId: number): Observable<TourExecutionDto> {
    return this.http.get<TourExecutionDto>(`${this.baseUrl}/user/${tourId}`);
  }

  start(tourId: number): Observable<TourExecutionDto> {
    return this.http.post<TourExecutionDto>(`${this.baseUrl}/start/${tourId}`, {});
  }

  abandon(executionId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/abandon/${executionId}`, {});
  }

  complete(executionId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/complete/${executionId}`, {});
  }

  queryKeyPointVisit(executionId: number, position: PositionDto): Observable<KeyPointVisitResponseDto> {
    return this.http.post<KeyPointVisitResponseDto>(
      `${this.baseUrl}/query-key-point-visit/${executionId}`,
      position
    );
  }
  sendChatMessage(request: TourChatRequest): Observable<TourChatResponse> {
  return this.http.post<TourChatResponse>(
    `${environment.apiHost}tourist/tour-execution/chat`,
    request
  );
}
}
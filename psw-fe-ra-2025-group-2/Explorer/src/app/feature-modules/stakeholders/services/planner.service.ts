import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

import {
  CreateScheduleDto,
  DayEntryDto,
  FullTourInfoDto,
  PartialTourInfoDto,
  SuggestionDto,
  UpdateDayNotesDto,
  UpdateScheduleDto
} from '../model/planner.model';

@Injectable({
  providedIn: 'root'
})
export class PlannerService {
  constructor(private http: HttpClient) {}

  getTourPlannerDetails(tourId: number): Observable<FullTourInfoDto> {
    return this.http.get<FullTourInfoDto>(`${environment.apiHost}tourist/tours/${tourId}/planner-details`);
  }

  getMyTours(): Observable<PartialTourInfoDto[]> {
    return this.http.get<PartialTourInfoDto[]>(`${environment.apiHost}tourist/tours/mine/partial`);
  }

  getPlannerForMonth(year: number, month: number): Observable<DayEntryDto[]> {
    const params = new HttpParams()
      .set('year', year.toString())
      .set('month', month.toString());
    
    return this.http.get<DayEntryDto[]>(`${environment.apiHost}planner`, { params });
  }

  createSchedule(dto: CreateScheduleDto): Observable<DayEntryDto> {
    const payload = {
      ...dto,
      start: dto.start.toISOString(),
      end: dto.end.toISOString()
    };
    
    console.log('Sending payload to backend:', payload);
    
    return this.http.post<DayEntryDto>(`${environment.apiHost}planner`, payload);
  }

  updateSchedule(dto: UpdateScheduleDto): Observable<DayEntryDto> {
    return this.http.put<DayEntryDto>(`${environment.apiHost}planner`, dto);
  }

  updateDayNotes(dto: UpdateDayNotesDto): Observable<DayEntryDto> {
    return this.http.put<DayEntryDto>(`${environment.apiHost}planner/day-notes`, dto);
  }

  deleteSchedule(scheduleEntryId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiHost}planner/${scheduleEntryId}`);
  }
  getSuggestions(year: number, month: number, day?: number): Observable<SuggestionDto[]> {
  let params = new HttpParams()
    .set('year', year.toString())
    .set('month', month.toString());
  
  if (day !== undefined && day !== null) {
    params = params.set('day', day.toString());
  }
  
  return this.http.get<SuggestionDto[]>(`${environment.apiHost}planner/suggestions`, { params });
  }
}
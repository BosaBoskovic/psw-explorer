import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { environment } from 'src/env/environment';
import { Encounter } from './model/encounter.model';
import { CreateEncounterDto } from './model/create-encounter.model';
import { TouristProgressDto } from './model/create-encounter.model';

export interface EncounterLocationPingDto {
  latitude: number;
  longitude: number;
  deltaSeconds?: number; // npr 10

}

export interface EncounterExecutionStatusDto {
  isCompleted: boolean;
  secondsInsideZone: number;
  requiredSeconds: number;
  completionTime?: string | null;

  activeTourists?: number; 
  inRange?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class EncounterService {

  constructor(private http: HttpClient) { }

  getEncounter(id: number): Observable<Encounter> {
    return this.http.get<Encounter>(environment.apiHost + 'encounters/' + id);
  }

  // Kompletiranje izazova (za Misc)
  completeEncounter(id: number): Observable<void> {
    return this.http.post<void>(environment.apiHost + 'encounters/complete/' + id, {});
  }
  
  getEncounters(page: number, pageSize: number): Observable<PagedResults<Encounter>> {
    return this.http.get<PagedResults<Encounter>>(environment.apiHost + 'encounters/all', {
      params: { page: page.toString(), pageSize: pageSize.toString() }
    });
  }

  createEncounter(encounter: Encounter): Observable<Encounter> {
    return this.http.post<Encounter>(environment.apiHost + 'encounters', encounter);
  }

  updateEncounter(encounter: Encounter): Observable<Encounter> {
    return this.http.put<Encounter>(environment.apiHost + 'encounters', encounter);
  }

  deleteEncounter(id: number): Observable<Encounter> {
    return this.http.delete<Encounter>(environment.apiHost + 'encounters/' + id);
  }

  activateEncounter(id: number): Observable<Encounter> {
    return this.http.post<Encounter>(environment.apiHost + 'encounters/activate/' + id, {});
  }

  archiveEncounter(id: number): Observable<Encounter> {
    return this.http.post<Encounter>(environment.apiHost + 'encounters/archive/' + id, {});
  }

  getEncountersMap(): Observable<Encounter[]> {
    return this.http.get<Encounter[]>(environment.apiHost + 'encounters/active');
  }

  pingSocialPresence(encounterId: number, latitude: number, longitude: number): Observable<any> {
  return this.http.post<any>(
    environment.apiHost + `encounters/${encounterId}/social/presence`,
    { latitude, longitude }
  );
}
    activateExecution(encounterId: number, dto: { latitude: number; longitude: number }): Observable<void> {
    return this.http.post<void>(
    environment.apiHost + 'encounters/activate-execution/' + encounterId,
    dto
  );
}

  pingLocation(encounterId: number, dto: EncounterLocationPingDto): Observable<EncounterExecutionStatusDto> {
    return this.http.post<EncounterExecutionStatusDto>(
      environment.apiHost + 'encounters/location/' + encounterId,
      dto
    );
  }


getExecutionStatus(encounterId: number): Observable<EncounterExecutionStatusDto> {
  return this.http.get<EncounterExecutionStatusDto>(
    environment.apiHost + 'encounters/execution-status/' + encounterId
  );
}

uploadEncounterImage(file: File): Observable<string> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<string>(
    environment.apiHost + 'encounters/upload-image',
    formData,
    { responseType: 'text' as 'json' } // 👈 workaround za Angular tipove
  );
}

getMyProgress(): Observable<TouristProgressDto> {
  return this.http.get<TouristProgressDto>(
    environment.apiHost + 'encounters/progress/me'
  );
}

createByTourist(dto: CreateEncounterDto): Observable<Encounter> {
  return this.http.post<Encounter>(environment.apiHost + 'encounters/tourist', dto);
}

cancelExecution(encounterId: number): Observable<void> {
    return this.http.delete<void>(environment.apiHost + 'encounters/execution/' + encounterId);
  }

}
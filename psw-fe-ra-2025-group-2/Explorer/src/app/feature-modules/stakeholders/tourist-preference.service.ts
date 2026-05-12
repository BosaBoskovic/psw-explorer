import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TouristPreference } from './model/tourist-preference.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class TouristPreferenceService {
  private apiUrl = environment.apiHost + 'tourist/preferences';

  constructor(private http: HttpClient) { }

  // Preuzmi preference trenutnog turiste
  getPreferences(): Observable<TouristPreference> {
    return this.http.get<TouristPreference>(this.apiUrl);
  }

  // Kreiraj novu preferencu
  createPreference(preference: TouristPreference): Observable<TouristPreference> {
    return this.http.post<TouristPreference>(this.apiUrl, preference);
  }

  // Ažuriraj postojeću preferencu
  updatePreference(preference: TouristPreference): Observable<TouristPreference> {
    return this.http.put<TouristPreference>(this.apiUrl, preference);
  }

  // Obriši preferencu
  deletePreference(): Observable<any> {
    return this.http.delete(this.apiUrl);
  }
}
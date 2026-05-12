import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PersonProfile } from './model/user-profile.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class UserProfileService {
  constructor(private http: HttpClient) { }

  getProfile(): Observable<PersonProfile> {
    return this.http.get<PersonProfile>(`${environment.apiHost}person`);
  }

  updateProfile(profile: PersonProfile): Observable<PersonProfile> {
    return this.http.put<PersonProfile>(`${environment.apiHost}person`, profile);
  }
}
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { EmergencyResponse, PhrasebookLanguageDto, PhrasebookSentenceDto, PhrasebookTranslateRequestDto, PhrasebookTranslateResponseDto } from './model/emergency.model';

@Injectable({ providedIn: 'root' })
export class EmergencyService {
  private readonly url = environment.apiHost + 'emergency/overview';

  constructor(private http: HttpClient) {}

  getEmergency(countryCode: string): Observable<EmergencyResponse> {
    const params = new HttpParams().set('country', countryCode);
    return this.http.get<EmergencyResponse>(this.url, { params });
  }

  getPhrasebookLanguages() {
    return this.http.get<PhrasebookLanguageDto[]>(`${environment.apiHost}emergency/phrasebook/languages`);
  }

  getPhrasebookSentences(lang: string) {
    return this.http.get<PhrasebookSentenceDto[]>(
      `${environment.apiHost}emergency/phrasebook/sentences`,
      { params: { lang } }
    );
  }

  translatePhrasebook(req: PhrasebookTranslateRequestDto) {
    return this.http.post<PhrasebookTranslateResponseDto>(
      `${environment.apiHost}emergency/phrasebook/translate`,
      req
    );
  }

}

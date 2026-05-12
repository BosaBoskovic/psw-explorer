import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { HelpSettingsDto, UpdateHelpSettingsDto } from './model/help-settings.model';
import { FaqItemDto } from './model/faq.model';

@Injectable({
  providedIn: 'root'
})
export class HelpService {
  private baseUrl = environment.apiHost;

  constructor(private http: HttpClient) {}

  // Help Settings
  getHelpSettings(): Observable<HelpSettingsDto> {
    return this.http.get<HelpSettingsDto>(`${this.baseUrl}help/settings`);
  }

  updateHelpSettings(dto: UpdateHelpSettingsDto): Observable<HelpSettingsDto> {
    return this.http.put<HelpSettingsDto>(`${this.baseUrl}help/settings`, dto);
  }

  // FAQ
  getActiveFaq(): Observable<FaqItemDto[]> {
    return this.http.get<FaqItemDto[]>(`${this.baseUrl}help/faq`);
  }

  addFaq(faq: any) {
    return this.http.post(`${this.baseUrl}administration/faq`, faq);
  }

  updateFaq(faq: FaqItemDto) {
    return this.http.put(`${this.baseUrl}administration/faq/${faq.id}`, {
        question: faq.question,
        answer: faq.answer,
        category: faq.category
    });
  }

  deleteFaq(id: number) {
    return this.http.delete(`${this.baseUrl}administration/faq/${id}`);
  }
}
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { OnboardingSlide, OnboardingProgress } from 'src/app/feature-modules/stakeholders/model/onboarding.model';

@Injectable({
  providedIn: 'root'
})
export class OnboardingService {
  constructor(private http: HttpClient) { }

  getSlides(role: number): Observable<OnboardingSlide[]> {
    return this.http.get<OnboardingSlide[]>(environment.apiHost + 'onboarding/' + role);
  }

  getProgress(userId: number): Observable<OnboardingProgress> {
    return this.http.get<OnboardingProgress>(environment.apiHost + 'onboarding/progress/' + userId);
  }

  completeOnboarding(userId: number): Observable<OnboardingProgress> {
    return this.http.post<OnboardingProgress>(environment.apiHost + 'onboarding/complete/' + userId, {});
  }
}
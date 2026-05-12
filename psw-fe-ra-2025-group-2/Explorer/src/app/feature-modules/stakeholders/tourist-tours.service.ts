import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { environment } from 'src/env/environment';
import { Tour } from '../tour-authoring/models/tour.model';

@Injectable({
  providedIn: 'root'
})
export class TouristToursService {

  private base = environment.apiHost + 'tourist/tours';

  constructor(private http: HttpClient, private authService: AuthService) { }

  getTours() : Observable<Tour[]> {
    const user = this.authService.user$.getValue();
    if(user.id === 0) return of([]);

    return this.http.get<Tour[]>(`${this.base}/mine-tour`);
  }
}

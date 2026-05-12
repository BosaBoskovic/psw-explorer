import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

interface Monument {
  id: number;
  name: string;
  description: string;
  yearOfCreation: number;
  state: number;
  latitude: number;
  longitude: number;
}

interface TouristObject {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
}

interface MapData {
  monuments: Monument[];
  touristObjects: TouristObject[];
}

@Injectable({
  providedIn: 'root'
})
export class TouristMapService {
  private baseUrl = environment.apiHost + 'tourist/points';

  constructor(private http: HttpClient) {}

  getMapPoints(): Observable<MapData> {
    return this.http.get<MapData>(`${this.baseUrl}/map`, {
      headers: this.getAuthHeaders()
    });
  }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token'); // or your token storage method
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }
}
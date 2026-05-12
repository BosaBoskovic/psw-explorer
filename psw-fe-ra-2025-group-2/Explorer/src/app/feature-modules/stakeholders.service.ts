import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { TouristEquipment } from './stakeholders/model/tourist-equipment.model';
import { PagedResults } from '../shared/model/paged-results.model';
import { Equipment } from './administration/model/equipment.model';

@Injectable({
  providedIn: 'root'
})
export class StakeholdersService {

  constructor(private http: HttpClient) { }

   
  getTouristEquipment(touristId: number): Observable<TouristEquipment> {
    return this.http.get<TouristEquipment>(environment.apiHost + `tourist/equipment/${touristId}`);
  }


  createTouristEquipment(data: TouristEquipment): Observable<TouristEquipment> {
    return this.http.post<TouristEquipment>(environment.apiHost +`tourist/equipment`, data);
  }

  updateTouristEquipment(data: TouristEquipment): Observable<TouristEquipment> {
    return this.http.put<TouristEquipment>(environment.apiHost +`tourist/equipment`, data);
  }

  getAllEquipment(): Observable<PagedResults<Equipment>> {
      return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'tourist/equipment/all')
    }

}

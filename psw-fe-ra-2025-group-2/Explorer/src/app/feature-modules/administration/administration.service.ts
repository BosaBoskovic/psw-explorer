import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

import { Equipment } from './model/equipment.model';
import { TouristObject } from './model/touristobject.model';
import { Monument } from './model/monument.model';
import { AuthorAwards } from './model/author-awards.model';

import { environment } from 'src/env/environment';
import { Observable } from 'rxjs';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

@Injectable({
  providedIn: 'root'
})
export class AdministrationService {

  constructor(private http: HttpClient) { }

 
  getEquipment(): Observable<PagedResults<Equipment>> {
    return this.http.get<PagedResults<Equipment>>(environment.apiHost + 'administration/equipment');
  }

  deleteEquipment(id: number): Observable<Equipment> {
    return this.http.delete<Equipment>(environment.apiHost + 'administration/equipment/' + id);
  }

  addEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.post<Equipment>(environment.apiHost + 'administration/equipment', equipment);
  }

  updateEquipment(equipment: Equipment): Observable<Equipment> {
    return this.http.put<Equipment>(environment.apiHost + 'administration/equipment/' + equipment.id, equipment);
  }

  
  getTouristObjects(): Observable<PagedResults<TouristObject>> {
    return this.http.get<PagedResults<TouristObject>>(environment.apiHost + 'administration/touristobject');
  }

  deleteTouristObject(id: number): Observable<TouristObject> {
    return this.http.delete<TouristObject>(environment.apiHost + 'administration/touristobject/' + id);
  }

  addTouristObject(touristObject: TouristObject): Observable<TouristObject> {
    return this.http.post<TouristObject>(environment.apiHost + 'administration/touristobject', touristObject);
  }

  updateTouristObject(touristObject: TouristObject): Observable<TouristObject> {
    return this.http.put<TouristObject>(
      environment.apiHost + 'administration/touristobject/' + touristObject.id,
      touristObject
    );
  }

  
  getMonument(): Observable<PagedResults<Monument>> {
    return this.http.get<PagedResults<Monument>>(environment.apiHost + 'administration/monuments');
  }

  deleteMonument(id: number): Observable<Monument> {
    return this.http.delete<Monument>(environment.apiHost + 'administration/monuments/' + id);
  }

  addMonument(monument: Monument): Observable<Monument> {
    return this.http.post<Monument>(environment.apiHost + 'administration/monuments', monument);
  }

  updateMonument(monument: Monument): Observable<Monument> {
    return this.http.put<Monument>(environment.apiHost + 'administration/monuments/' + monument.id, monument);
  }

  
  getAuthorAwards(): Observable<PagedResults<AuthorAwards>> {
    return this.http.get<PagedResults<AuthorAwards>>(environment.apiHost + 'administration/authorawards');
  }

  deleteAuthorAwards(id: number): Observable<AuthorAwards> {
    return this.http.delete<AuthorAwards>(environment.apiHost + 'administration/authorawards/' + id);
  }

  addAuthorAwards(awards: AuthorAwards): Observable<AuthorAwards> {
    return this.http.post<AuthorAwards>(environment.apiHost + 'administration/authorawards', awards);
  }

  updateAuthorAwards(awards: AuthorAwards): Observable<AuthorAwards> {
    return this.http.put<AuthorAwards>(
      environment.apiHost + 'administration/authorawards/' + awards.id,
      awards
    );
  }
}

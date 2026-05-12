import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface TourProblem {
  id: number;
  tourId: number;
  category: string;
  priority: string;
  description: string;
  createdAt: string;
}

export interface CreateTourProblem {
  tourId: number;
  category: string;
  priority: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class TourProblemService {

  private readonly baseUrl = environment.apiHost + 'tourist/tour-problems';

  constructor(private http: HttpClient) {}

  getForCreator(): Observable<TourProblem[]> {
    return this.http.get<TourProblem[]>(this.baseUrl);
  }

  create(dto: CreateTourProblem): Observable<TourProblem> {
    return this.http.post<TourProblem>(this.baseUrl, dto);
  }

  update(problem: TourProblem): Observable<TourProblem> {
    return this.http.put<TourProblem>(`${this.baseUrl}/${problem.id}`, problem);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

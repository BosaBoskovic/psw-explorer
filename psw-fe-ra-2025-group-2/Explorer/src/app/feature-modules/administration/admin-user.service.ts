import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface AdminUserInfoDto {
  username: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface PagedResult<T> {
  results: T[];
  totalCount: number;
}

export interface AccountRegistrationDto {
  username: string;
  password: string;
  email: string;
  role: string;
  name: string;
  surname: string;
}

@Injectable({
  providedIn: 'root'
})
export class AdminUserService {

  private api = 'administration/users';

  constructor(private http: HttpClient) { }

  getUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<AdminUserInfoDto>> {
    return this.http.get<PagedResult<AdminUserInfoDto>>(
      `${environment.apiHost}${this.api}?pageNumber=${pageNumber}&pageSize=${pageSize}`
    );
  }

  createAccount(dto: AccountRegistrationDto): Observable<any> {
    return this.http.post(environment.apiHost + this.api, dto);
  }

  blockUser(username: string): Observable<any> {
    return this.http.put(`${environment.apiHost}${this.api}/${username}/block`, null);
  }

  unblockUser(username: string): Observable<any> {
    return this.http.put(`${environment.apiHost}${this.api}/${username}/unblock`, null);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../env/environment';

export interface Club {
  id: number;
  name: string;
  description: string;
  imageUrls: string[];
  ownerId: number;
}
export interface InvitableTourist {
  id: number;
  username: string;
}

export interface TouristBasic {
  id: number;
  username: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClubService {
  private readonly baseUrl = `${environment.apiHost}tourist/clubs`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Club[]> {
    return this.http.get<Club[]>(this.baseUrl);
  }

  getById(id: number): Observable<Club> {
    return this.http.get<Club>(`${this.baseUrl}/${id}`);
  }

  create(club: Omit<Club, 'id'>): Observable<Club> {
    return this.http.post<Club>(this.baseUrl, club);
  }

  update(id: number, club: Omit<Club, 'id' | 'ownerId'>): Observable<Club> {
    return this.http.put<Club>(`${this.baseUrl}/${id}`, club);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  // === Membership Requests ===

  // Turista šalje zahtev da se pridruži klubu
  requestToJoin(clubId: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${clubId}/join-requests`,
      {},
      { responseType: 'text' as 'json' }  // <- očekuj tekst, ne JSON
    );
  }

  // Turista povlači zahtev
  withdrawRequest(clubId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${clubId}/join-requests`,
      { responseType: 'text' as 'json' }
    );
  }

  // Vlasnik prihvata zahtev
  acceptRequest(clubId: number, touristId: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${clubId}/join-requests/${touristId}/accept`,
      {},
      { responseType: 'text' as 'json' }
    );
  }

  // Vlasnik odbija zahtev
  rejectRequest(clubId: number, touristId: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${clubId}/join-requests/${touristId}/reject`,
      {},
      { responseType: 'text' as 'json' }
    );
  }

  // === Invitations ===

  // Vlasnik šalje poziv turistu
  inviteTourist(clubId: number, touristId: number): Observable<void> {
    return this.http.post<void>(
      `${this.baseUrl}/${clubId}/invite/${touristId}`,
      {},
      { responseType: 'text' as 'json' }
    );
  }

  // === Members ===

  // Vlasnik izbacuje člana iz kluba
  removeMember(clubId: number, touristId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${clubId}/members/${touristId}`,
      { responseType: 'text' as 'json' }
    );
  }

  getInvitableTourists(clubId: number, q?: string): Observable<InvitableTourist[]> {
  const params: any = {};
  if (q && q.trim().length > 0) params.q = q.trim();

  return this.http.get<InvitableTourist[]>(
    `${this.baseUrl}/${clubId}/invitable-tourists`,
    { params }
  );
}

getJoinRequestsList(clubId: number) {
  return this.http.get<TouristBasic[]>(`${this.baseUrl}/${clubId}/join-requests/list`);
}

getMembersList(clubId: number) {
  return this.http.get<TouristBasic[]>(`${this.baseUrl}/${clubId}/members/list`);
}

getMyInvitations(): Observable<number[]> {
  return this.http.get<number[]>(
    `${this.baseUrl}/my-invitations`
  );
}

acceptInvitation(clubId: number): Observable<void> {
  return this.http.post<void>(
    `${this.baseUrl}/${clubId}/invitation/accept`,
    {},
    { responseType: 'text' as 'json' }
  );
}

rejectInvitation(clubId: number): Observable<void> {
  return this.http.post<void>(
    `${this.baseUrl}/${clubId}/invitation/reject`,
    {},
    { responseType: 'text' as 'json' }
  );
}


getMyMemberships(): Observable<number[]> {
  return this.http.get<number[]>(`${this.baseUrl}/my-memberships`);
}

getMyJoinRequests(): Observable<number[]> {
  return this.http.get<number[]>(`${this.baseUrl}/my-join-requests`);
}

uploadImage(file: File): Observable<string> {
  const formData = new FormData();
  formData.append('file', file);
  return this.http.post(`${this.baseUrl}/upload-image`, formData, {
    responseType: 'text' as 'json'
  }) as Observable<string>;
}





}

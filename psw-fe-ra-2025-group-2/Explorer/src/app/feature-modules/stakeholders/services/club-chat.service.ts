import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';

export interface ClubMessage {
  id: number;
  senderId: number;
  content: string;
  createdAt: string;
  updatedAt?: string;
}

export interface SendClubMessageDto {
  content: string;
}

@Injectable({
  providedIn: 'root'
})
export class ClubChatService {
  private baseUrl = `${environment.apiHost}club-chats`;

  constructor(private http: HttpClient) {}

  // Pošalji poruku u club chat
  sendMessage(clubId: number, content: string): Observable<ClubMessage> {
    return this.http.post<ClubMessage>(
      `${this.baseUrl}/${clubId}/messages`,
      { content: content }  // ✅ Šalji kao objekat
    );
  }

  // Učitaj sve poruke za klub
  getMessages(clubId: number): Observable<ClubMessage[]> {
    return this.http.get<ClubMessage[]>(
      `${this.baseUrl}/${clubId}/messages`
    );
  }

  // Edit poruke
editMessage(clubId: number, messageId: number, content: string): Observable<ClubMessage> {
  return this.http.put<ClubMessage>(
    `${this.baseUrl}/${clubId}/messages/${messageId}`,
    { content }
  );
}

// Delete poruke
deleteMessage(clubId: number, messageId: number): Observable<void> {
  return this.http.delete<void>(
    `${this.baseUrl}/${clubId}/messages/${messageId}`
  );
}

  
}
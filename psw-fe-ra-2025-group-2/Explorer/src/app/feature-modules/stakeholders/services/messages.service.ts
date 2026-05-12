import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/env/environment';
import { Message } from '../model/message.model';
import { Observable } from 'rxjs';

export interface UserBasic {
  id: number;
  username: string;
  role: number;
}

@Injectable({
  providedIn: 'root'
})
export class MessagesService {

  private baseUrl = `${environment.apiHost}messages`;

  constructor(private http: HttpClient) {}

  getMyMessages() {
    return this.http.get<Message[]>(this.baseUrl);
  }

  getConversation(userId: number) {
    return this.http.get<Message[]>(`${this.baseUrl}/conversations/${userId}`);
  }

  sendMessage(receiverId: number, content: string) {
    return this.http.post<Message>(this.baseUrl, {
      receiverId,
      content
    });
  }

  editMessage(id: number, content: string) {
    return this.http.put<Message>(`${this.baseUrl}/${id}`, { content });
  }

  deleteMessage(id: number) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
  
  getAllUsers(): Observable<UserBasic[]> {
    return this.http.get<UserBasic[]>(`${this.baseUrl}/users`);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/env/environment';
import { Notification } from './model/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = environment.apiHost + 'wallet/notifications';

  constructor(private http: HttpClient) {}

  // Dobavi sve notifikacije trenutnog turiste
  getAllNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.apiUrl);
  }

  // Dobavi samo nepročitane notifikacije
  getUnreadNotifications(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/unread`);
  }

  // Označi notifikaciju kao pročitanu
  markAsRead(notificationId: number): Observable<string> {
    return this.http.put(
      `${this.apiUrl}/${notificationId}/read`, 
      {},
      { responseType: 'text' }
    );
  }
}
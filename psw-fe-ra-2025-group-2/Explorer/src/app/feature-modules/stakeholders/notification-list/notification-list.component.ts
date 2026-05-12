import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../../administration/notification.service';
import { Notification } from '../../administration/model/notification.model';

@Component({
  selector: 'app-notification-list',
  templateUrl: './notification-list.component.html',
  styleUrls: ['./notification-list.component.css']
})
export class NotificationListComponent implements OnInit {
  notifications: Notification[] = [];
  unreadCount: number = 0;
  loading: boolean = true;
  error: string = '';
  showUnreadOnly: boolean = false;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.loading = true;
    this.error = '';
    
    const request = this.showUnreadOnly 
      ? this.notificationService.getUnreadNotifications()
      : this.notificationService.getAllNotifications();

    request.subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.unreadCount = notifications.filter(n => !n.isRead).length;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load notifications';
        this.loading = false;
        console.error('Notification error:', err);
      }
    });
  }

  markAsRead(notificationId: number): void {
    this.notificationService.markAsRead(notificationId).subscribe({
      next: () => {
        const index = this.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
          this.notifications[index].isRead = true;
          this.unreadCount--;
  
          // Ako je uključen filter za nepročitane, ukloni odmah iz liste
          if (this.showUnreadOnly) {
            this.notifications.splice(index, 1);
          }
        }
      },
      error: (err) => {
        console.error('Failed to mark notification as read:', err);
      }
    });
  }
  

  toggleFilter(): void {
    this.showUnreadOnly = !this.showUnreadOnly;
    this.loadNotifications();
  }

  getNotificationIcon(type: string): string {
    switch(type) {
      case 'WalletDeposit': 
        return 'account_balance_wallet';
      case 'General': 
        return 'info';
      default: 
        return 'notifications';
    }
  }
}
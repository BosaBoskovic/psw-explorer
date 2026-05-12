import { Component, OnInit } from '@angular/core';
import { NotificationService } from '../services/notification.service';
import { NotificationDto, NotificationType } from '../models/public-key-point.model';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit {
  notifications: NotificationDto[] = [];
  isLoading = true;
  errorMessage: string = '';

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.loadNotifications();
  }

  loadNotifications(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.notificationService.getUserNotifications().subscribe({
      next: (data) => {
        this.notifications = data.sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Greška pri učitavanju notifikacija. Pokušajte ponovo.';
        console.error('Error loading notifications:', error);
      }
    });
  }

  markAsRead(notification: NotificationDto): void {
    if (notification.isRead) return;

    this.notificationService.markAsRead(notification.id).subscribe({
      next: () => {
        notification.isRead = true;
      },
      error: (error) => {
        console.error('Error marking notification as read:', error);
      }
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
      },
      error: (error) => {
        console.error('Error marking all notifications as read:', error);
      }
    });
  }

  getNotificationIcon(type: NotificationType): string {
    switch (type) {
      case NotificationType.PublicKeyPointApproved:
        return 'check_circle';
      case NotificationType.PublicKeyPointRejected:
        return 'cancel';
      case NotificationType.NewPublicKeyPointRequest:
        return 'notifications_active';
      default:
        return 'notifications';
    }
  }

  getNotificationClass(type: NotificationType): string {
    switch (type) {
      case NotificationType.PublicKeyPointApproved:
        return 'notification-approved';
      case NotificationType.PublicKeyPointRejected:
        return 'notification-rejected';
      case NotificationType.NewPublicKeyPointRequest:
        return 'notification-new';
      default:
        return '';
    }
  }

  formatDate(date: Date): string {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffMs = now.getTime() - notificationDate.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} mins ago`;
    if (diffHours < 24) return `Before ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'}`;
    if (diffDays < 7) return `Before ${diffDays} ${diffDays === 1 ? 'day' : 'days'}`;

    return notificationDate.toLocaleDateString('sr-RS', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }
}

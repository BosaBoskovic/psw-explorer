import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PublicKeyPointService } from '../services/public-key-point.service';
import { NotificationService } from '../services/notification.service';
import { PublicKeyPointRequestDto, PublicKeyPointRequestStatus } from '../models/public-key-point.model';
import { RejectDialogComponent } from '../reject-dialog/reject-dialog.component';

@Component({
  selector: 'app-admin-public-key-point-requests',
  templateUrl: './admin-public-key-point-requests.component.html',
  styleUrls: ['./admin-public-key-point-requests.component.css']
})
export class AdminPublicKeyPointRequestsComponent implements OnInit {
  pendingRequests: PublicKeyPointRequestDto[] = [];
  isLoading = true;
  errorMessage: string = '';
  successMessage: string = '';

  displayedColumns: string[] = ['name', 'description', 'location', 'createdAt', 'actions'];

  constructor(
    private publicKeyPointService: PublicKeyPointService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadPendingRequests();
  }

  loadPendingRequests(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.publicKeyPointService.getPendingRequests().subscribe({
      next: (data) => {
        this.pendingRequests = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Error loading request. Try again.';
        console.error('Error loading pending requests:', error);
      }
    });
  }

  approveRequest(request: PublicKeyPointRequestDto): void {
    if (!confirm(`Are you sure you want to approve the request for "${request.publicKeyPoint?.name}"?`)) {
      return;
    }

    this.publicKeyPointService.approveRequest(request.id).subscribe({
      next: (response) => {
        this.successMessage = `The request for "${request.publicKeyPoint?.name}" was successfully approved!`;
        this.loadPendingRequests();
        this.notificationService.refreshUnreadCount();
        
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      },
      error: (error) => {
        this.errorMessage = 'Error approving the request. Try again.';
        console.error('Error approving request:', error);
      }
    });
  }

  openRejectDialog(request: PublicKeyPointRequestDto): void {
    const dialogRef = this.dialog.open(RejectDialogComponent, {
      width: '500px',
      data: { keyPointName: request.publicKeyPoint?.name }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result !== undefined) {
        this.rejectRequest(request, result);
      }
    });
  }

  private rejectRequest(request: PublicKeyPointRequestDto, reason?: string): void {
    this.publicKeyPointService.rejectRequest(request.id, reason).subscribe({
      next: (response) => {
        this.successMessage = `The request for "${request.publicKeyPoint?.name}" was denied.`;
        this.loadPendingRequests();
        this.notificationService.refreshUnreadCount();
        
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      },
      error: (error) => {
        this.errorMessage = 'Error rejecting the request. Try again.';
        console.error('Error rejecting request:', error);
      }
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatCoordinates(lat: number, lng: number): string {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  }
}

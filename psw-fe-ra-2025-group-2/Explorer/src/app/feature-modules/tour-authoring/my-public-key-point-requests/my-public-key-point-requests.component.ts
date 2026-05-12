import { Component, OnInit } from '@angular/core';
import { PublicKeyPointService } from '../services/public-key-point.service';
import { PublicKeyPointRequestDto, PublicKeyPointRequestStatus } from '../models/public-key-point.model';

@Component({
  selector: 'app-my-public-key-point-requests',
  templateUrl: './my-public-key-point-requests.component.html',
  styleUrls: ['./my-public-key-point-requests.component.css']
})
export class MyPublicKeyPointRequestsComponent implements OnInit {
  requests: PublicKeyPointRequestDto[] = [];
  isLoading = true;
  errorMessage: string = '';

  displayedColumns: string[] = ['name', 'description', 'status', 'createdAt', 'processedAt', 'rejectionReason'];

  constructor(private publicKeyPointService: PublicKeyPointService) {}

  ngOnInit(): void {
    this.loadMyRequests();
  }

  loadMyRequests(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.publicKeyPointService.getMyRequests().subscribe({
      next: (data) => {
        this.requests = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Error loading request. Try again.';
        console.error('Error loading requests:', error);
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case PublicKeyPointRequestStatus.Pending:
        return 'status-pending';
      case PublicKeyPointRequestStatus.Approved:
        return 'status-approved';
      case PublicKeyPointRequestStatus.Rejected:
        return 'status-rejected';
      default:
        return '';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case PublicKeyPointRequestStatus.Pending:
        return 'schedule';
      case PublicKeyPointRequestStatus.Approved:
        return 'check_circle';
      case PublicKeyPointRequestStatus.Rejected:
        return 'cancel';
      default:
        return 'help';
    }
  }

  getStatusText(status: string): string {
    switch (status) {
      case PublicKeyPointRequestStatus.Pending:
        return 'Pending';
      case PublicKeyPointRequestStatus.Approved:
        return 'Accepted';
      case PublicKeyPointRequestStatus.Rejected:
        return 'Rejected';
      default:
        return status;
    }
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

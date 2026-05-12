import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MapPoint } from 'src/app/shared/map/map.component';
import { PositionService, TouristPositionDto } from '../position.service';

@Component({
  selector: 'xp-position-simulator-dialog',
  template: `
    <div class="position-dialog">
      <h2 mat-dialog-title>
        <mat-icon class="title-icon">my_location</mat-icon>
        Set Your Position
      </h2>

      <mat-dialog-content>
        <p class="instruction">Click on the map to set your current location</p>

        <div class="message-container">
          <div class="success-message" *ngIf="successMessage">
            <mat-icon>check_circle</mat-icon>
            {{ successMessage }}
          </div>

          <div class="error-message" *ngIf="errorMessage">
            <mat-icon>error</mat-icon>
            {{ errorMessage }}
          </div>
        </div>

        <div class="current-position" *ngIf="hasPosition">
          <mat-icon>location_on</mat-icon>
          <span>{{ getCurrentCoordinates() }}</span>
        </div>

        <div class="map-wrapper">
          <div class="loading-overlay" *ngIf="isLoading">
            <mat-spinner diameter="40"></mat-spinner>
            <p>Updating position...</p>
          </div>

          <xp-map
            [waypoints]="currentPosition"
            [enableRouting]="false"
            [readonly]="false"
            [autoFitBounds]="false"
            [centerLat]="defaultLat"
            [centerLng]="defaultLng"
            (pointSelected)="onMapClick($event)">
          </xp-map>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="onClose()">
          <mat-icon>close</mat-icon> Close
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .position-dialog {
      min-width: 500px;
      max-width: 700px;
    }

    h2 {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--color-text-dark);
      margin: 0;
      padding-bottom: 16px;
      border-bottom: 2px solid var(--color-olive-deep);
    }

    .title-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: var(--color-accent);
    }

    .instruction {
      color: var(--color-text-dark);
      margin: 16px 0;
      font-size: 14px;
    }

    .message-container {
      margin-bottom: 12px;
    }

    .success-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: var(--color-olive);
      color: var(--color-text-dark);
      border-radius: 8px;
      font-size: 14px;
    }

    .success-message mat-icon {
      color: var(--color-bg-alt);
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: var(--color-accent);
      color: var(--color-text-light);
      border-radius: 8px;
      font-size: 14px;
    }

    .current-position {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: var(--color-sand);
      border: 1px solid var(--color-olive-deep);
      border-radius: 8px;
      margin-bottom: 16px;
      font-size: 14px;
      color: var(--color-text-dark);
    }

    .current-position mat-icon {
      color: var(--color-accent);
    }

    .map-wrapper {
      position: relative;
      height: 350px;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid var(--color-olive-deep);
    }

    .loading-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .loading-overlay p {
      margin-top: 12px;
      color: var(--color-text-dark);
    }

    mat-dialog-actions {
      padding-top: 16px;
      border-top: 1px solid var(--color-sand);
    }

    button {
      border-radius: 20px !important;
    }

    button mat-icon {
      margin-right: 4px;
    }

    @media (max-width: 600px) {
      .position-dialog {
        min-width: unset;
        width: 100%;
      }

      .map-wrapper {
        height: 280px;
      }
    }
  `]
})
export class PositionSimulatorDialogComponent implements OnInit {

  currentPosition: MapPoint[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  hasPosition: boolean = false;

  defaultLat: number = 45.2396;
  defaultLng: number = 19.8227;

  constructor(
    private dialogRef: MatDialogRef<PositionSimulatorDialogComponent>,
    private positionService: PositionService,
    @Inject(MAT_DIALOG_DATA) public data: { touristId: number; currentLat?: number; currentLng?: number }
  ) {}

  ngOnInit(): void {
    if (this.data.currentLat && this.data.currentLng) {
      this.defaultLat = this.data.currentLat;
      this.defaultLng = this.data.currentLng;
      this.currentPosition = [{
        lat: this.data.currentLat,
        lng: this.data.currentLng,
        label: 'Your Position',
        popupText: `Current position: ${this.data.currentLat.toFixed(6)}, ${this.data.currentLng.toFixed(6)}`
      }];
      this.hasPosition = true;
    } else {
      this.loadCurrentPosition();
    }
  }

  loadCurrentPosition(): void {
    if (!this.data.touristId) {
      this.errorMessage = 'User not authenticated';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.positionService.getPositionByTouristId(this.data.touristId).subscribe({
      next: (position: TouristPositionDto) => {
        this.currentPosition = [{
          lat: position.latitude,
          lng: position.longitude,
          label: 'Your Position',
          popupText: `Current position: ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`
        }];
        this.hasPosition = true;
        this.defaultLat = position.latitude;
        this.defaultLng = position.longitude;
        this.isLoading = false;
      },
      error: () => {
        this.currentPosition = [];
        this.hasPosition = false;
        this.isLoading = false;
      }
    });
  }

  onMapClick(point: { lat: number; lng: number }): void {
    if (!this.data.touristId) {
      this.errorMessage = 'You must be logged in to set your position';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const positionDto: TouristPositionDto = {
      touristId: this.data.touristId,
      latitude: point.lat,
      longitude: point.lng
    };

    this.positionService.updatePosition(this.data.touristId, positionDto).subscribe({
      next: (position: TouristPositionDto) => {
        this.currentPosition = [{
          lat: position.latitude,
          lng: position.longitude,
          label: 'Your Position',
          popupText: `Position: ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`
        }];
        this.hasPosition = true;
        this.successMessage = 'Position updated! It will be detected on next check.';
        this.isLoading = false;

        setTimeout(() => {
          this.successMessage = '';
        }, 3000);
      },
      error: (err) => {
        this.errorMessage = 'Failed to update position. Please try again.';
        this.isLoading = false;
        console.error('Error updating position:', err);
      }
    });
  }

  getCurrentCoordinates(): string {
    if (this.currentPosition.length === 0) {
      return 'No position set';
    }
    const point = this.currentPosition[0];
    return `${point.lat.toFixed(6)}, ${point.lng.toFixed(6)}`;
  }

  onClose(): void {
    this.dialogRef.close(this.hasPosition ? this.currentPosition[0] : null);
  }
}

import { Component, OnInit } from '@angular/core';
import { MapPoint } from 'src/app/shared/map/map.component';
import { PositionService, TouristPositionDto } from '../position.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tourist-position-simulator',
  templateUrl: './tourist-position-simulator.component.html',
  styleUrls: ['./tourist-position-simulator.component.css']
})
export class TouristPositionSimulatorComponent implements OnInit {
  
  currentPosition: MapPoint[] = [];
  touristId: number = 0;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  hasPosition: boolean = false;

  // Default center - Novi Sad
  defaultLat: number = 45.2396;
  defaultLng: number = 19.8227;

  constructor(
    private positionService: PositionService,
    private authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.loadTouristId();
    this.loadCurrentPosition();
  }

  private loadTouristId(): void {
    const user = this.authService.user$.value;
    if (user && user.id) {
      this.touristId = user.id;
    }
  }

  loadCurrentPosition(): void {
    if (!this.touristId) {
      this.errorMessage = 'User not authenticated';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.positionService.getPositionByTouristId(this.touristId).subscribe({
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
      error: (err) => {
        console.log('No existing position found, starting fresh');
        this.currentPosition = [];
        this.hasPosition = false;
        this.isLoading = false;
      }
    });
  }

  onMapClick(point: { lat: number; lng: number }): void {
    if (!this.touristId) {
      this.errorMessage = 'You must be logged in to set your position';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const positionDto: TouristPositionDto = {
      touristId: this.touristId,
      latitude: point.lat,
      longitude: point.lng
    };

    this.positionService.updatePosition(this.touristId, positionDto).subscribe({
      next: (position: TouristPositionDto) => {
        this.gaService.event('set_position', 'simulator', `Lat: ${point.lat.toFixed(2)}, Lng: ${point.lng.toFixed(2)}`);
        this.currentPosition = [{
          lat: position.latitude,
          lng: position.longitude,
          label: 'Your Position',
          popupText: `Position: ${position.latitude.toFixed(6)}, ${position.longitude.toFixed(6)}`
        }];
        this.hasPosition = true;
        this.successMessage = 'Position updated successfully!';
        this.isLoading = false;

        // Clear success message after 3 seconds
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

  clearPosition(): void {
    this.currentPosition = [];
    this.hasPosition = false;
    this.successMessage = '';
    this.errorMessage = '';
  }
}
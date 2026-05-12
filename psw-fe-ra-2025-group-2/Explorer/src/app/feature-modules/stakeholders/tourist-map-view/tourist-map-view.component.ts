import { Component, OnInit } from '@angular/core';
import { MapPoint } from 'src/app/shared/map/map.component';
import { TouristMapService } from '../tourist-map.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

interface Monument {
  id: number;
  name: string;
  description: string;
  yearOfCreation: number;
  state: number;
  latitude: number;
  longitude: number;
}

interface TouristObject {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
}

interface MapData {
  monuments: Monument[];
  touristObjects: TouristObject[];
}

@Component({
  selector: 'xp-tourist-map-view',
  templateUrl: './tourist-map-view.component.html',
  styleUrls: ['./tourist-map-view.component.css']
})
export class TouristMapViewComponent implements OnInit {
  mapPoints: MapPoint[] = [];
  
  loading: boolean = true;
  error: string | null = null;

  // Map settings
  centerLat: number = 45.2396;
  centerLng: number = 19.8227;
  zoom: number = 13;

  constructor(private touristMapService: TouristMapService,
              private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.loadMapData();
  }

  private loadMapData(): void {
    this.loading = true;
    this.error = null;

    this.touristMapService.getMapPoints().subscribe({
      next: (data: MapData) => {
        // Convert both monuments and tourist objects to MapPoints
        this.mapPoints = [
          ...this.convertMonuments(data.monuments),
          ...this.convertTouristObjects(data.touristObjects)
        ];

        const totalObjects = data.monuments.length + data.touristObjects.length;
        this.gaService.event('view_tourist_map', 'map', `Objects loaded: ${totalObjects}`);
        
        // Auto-center map
        this.calculateMapCenter();
        
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading map data:', err);
        this.error = 'Failed to load map data. Please try again.';
        this.loading = false;
      }
    });
  }

  private convertMonuments(monuments: Monument[]): MapPoint[] {
    return monuments.map(monument => ({
      lat: monument.latitude,
      lng: monument.longitude,
      label: monument.name,
      popupText: this.createMonumentPopup(monument)
    }));
  }

  private convertTouristObjects(objects: TouristObject[]): MapPoint[] {
    return objects.map(obj => ({
      lat: obj.latitude,
      lng: obj.longitude,
      label: obj.name,
      popupText: this.createObjectPopup(obj)
    }));
  }

  private createMonumentPopup(monument: Monument): string {
    return `
      <div style="min-width: 200px;">
        <h3 style="margin: 0 0 10px 0; color: #3f51b5;">🏛️ ${monument.name}</h3>
        <p style="margin: 5px 0;"><strong>Description:</strong> ${monument.description}</p>
        <p style="margin: 5px 0;"><strong>Year:</strong> ${monument.yearOfCreation}</p>
        <p style="margin: 5px 0;"><strong>Status:</strong> ${this.getStateLabel(monument.state)}</p>
      </div>
    `;
  }

  private createObjectPopup(obj: TouristObject): string {
    return `
      <div style="min-width: 200px;">
        <h3 style="margin: 0 0 10px 0; color: #4caf50;">📍 ${obj.name}</h3>
        <p style="margin: 5px 0;"><strong>Category:</strong> ${obj.category}</p>
      </div>
    `;
  }

  private getStateLabel(state: number): string {
    switch (state) {
      case 0: return 'Active';
      case 1: return 'Inactive';
      case 2: return 'Under Restoration';
      default: return 'Unknown';
    }
  }

  private calculateMapCenter(): void {
    if (this.mapPoints.length === 0) return;

    const sumLat = this.mapPoints.reduce((sum, point) => sum + point.lat, 0);
    const sumLng = this.mapPoints.reduce((sum, point) => sum + point.lng, 0);

    this.centerLat = sumLat / this.mapPoints.length;
    this.centerLng = sumLng / this.mapPoints.length;
  }

  refresh(): void {
    this.loadMapData();
  }
}
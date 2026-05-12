import {  
  Component, 
  AfterViewInit, 
  Input, 
  Output, 
  EventEmitter, 
  OnChanges, 
  SimpleChanges,
  OnDestroy 
} from '@angular/core';
import * as L from 'leaflet';
import { MapService } from './map.service';
import 'leaflet-routing-machine';
import { environment } from '../../../env/environment';

export interface MapPoint {
  id?: number;
  lat: number;
  lng: number;
  label?: string;
  popupText?: string;
  icon?: string;
  markerType?: 'selected' | 'tour' |'user' | 'completed' | 'current' | 'locked';  
}

export interface RouteInfo {
  distance: number; // meters
  duration: number; // seconds
}

@Component({
  selector: 'xp-map',
  templateUrl: './map.component.html',
  styleUrls: ['./map.component.css'],
})
export class MapComponent implements AfterViewInit, OnChanges, OnDestroy {
  // Unique ID for this map instance
  public mapId: string = `map-${Math.random().toString(36).substr(2, 9)}`;

  // INPUTS
  @Input() waypoints: MapPoint[] = [];
  @Input() objects: MapPoint[] = [];
  @Input() enableRouting: boolean = true;
  @Input() readonly: boolean = false;
  @Input() autoFitBounds: boolean = true;
  @Input() centerLat: number = 45.2396;
  @Input() centerLng: number = 19.8227;
  @Input() zoom: number = 13;
  @Input() showResetButton: boolean = true;
  

  // OUTPUTS
  @Output() pointSelected = new EventEmitter<{ lat: number; lng: number }>();
  @Output() routeCalculated = new EventEmitter<RouteInfo>();
  @Output() markerClicked = new EventEmitter<MapPoint>();


  // State
  private map: any;
  public routeControl: any;
  private markers: L.Marker[] = [];
  private objectMarkers: L.Marker[] = [];
  
  public routeInfo: RouteInfo | null = null;
  public showRouteInfo: boolean = false;

  constructor(private mapService: MapService) {}

  ngAfterViewInit(): void {
    // Small delay to ensure DOM is ready
    setTimeout(() => {
      this.initMap();
    }, 100);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.map) return;

    if (changes['waypoints'] && !changes['waypoints'].firstChange) {
      this.updateRoute();
    }

    if (changes['objects'] && !changes['objects'].firstChange) {
      this.updateObjectMarkers();
    }

    if (changes['centerLat'] || changes['centerLng']) {
      this.map.setView([this.centerLat, this.centerLng], this.zoom);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    // Check if map container exists
    const mapElement = document.getElementById(this.mapId);
    if (!mapElement) {
      console.error('Map container not found:', this.mapId);
      return;
    }

    // Fix default icon issue
    const DefaultIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png',
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon-2x.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });
    L.Marker.prototype.options.icon = DefaultIcon;

    // Initialize map
    this.map = L.map(this.mapId, {
      center: [this.centerLat, this.centerLng],
      zoom: this.zoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      minZoom: 3,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    // Invalidate size after initialization
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 200);

    if (!this.readonly) {
      this.registerOnClick();
    }

    this.updateRoute();
    this.updateObjectMarkers();
  }

  private registerOnClick(): void {
    this.map.on('click', (e: any) => {
      const { lat, lng } = e.latlng;
      
      // Add temporary marker
      const marker = L.marker([lat, lng]).addTo(this.map);
      this.markers.push(marker);
      
      // Emit event
      this.pointSelected.emit({ lat, lng });
    });
  }

  private updateRoute(): void {
    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl = null;
      this.routeInfo = null;
      this.showRouteInfo = false;
    }

    this.clearWaypointMarkers();

    if (!this.enableRouting || this.waypoints.length < 2) {
  this.waypoints.forEach(wp => {
    const marker = L.marker([wp.lat, wp.lng], {
      icon: this.createCustomIcon(wp.markerType)
    }).addTo(this.map);
    
    if (wp.popupText) {
      marker.bindPopup(wp.popupText);
    }
    this.markers.push(marker);
  });
  return;
}

    // Create route
    const points = this.waypoints.map(p => L.latLng(p.lat, p.lng));

    this.routeControl = (L.Routing as any).control({
      waypoints: points,
      router: (L.Routing as any).mapbox(environment.mapboxToken, {
        profile: 'mapbox/walking'
      }),
      show: false,
      addWaypoints: false,
      routeWhileDragging: false,
      lineOptions: {
        styles: [{ color: '#3f51b5', weight: 5, opacity: 0.7 }]
      },
      createMarker: (i: number, wp: any, n: number) => {
  const waypointData = this.waypoints[i];
  const marker = L.marker(wp.latLng, {
    draggable: false,
    icon: this.createCustomIcon(waypointData?.markerType)  // ← Koristi custom ikonu
  });

        if (waypointData?.popupText) {
          marker.bindPopup(waypointData.popupText);
        } else {
          const label = waypointData?.label || (i === 0 ? 'Start' : i === n - 1 ? 'End' : `Point ${i + 1}`);
          marker.bindPopup(label);
        }

        return marker;
      }
    }).addTo(this.map);

    // Listen to routing events
    this.routeControl.on('routesfound', (e: any) => {
      const routes = e.routes;
      if (routes && routes.length > 0) {
        const route = routes[0];
        this.routeInfo = {
          distance: route.summary.totalDistance,
          duration: route.summary.totalTime
        };
        this.showRouteInfo = true;
        this.routeCalculated.emit(this.routeInfo);
      }
    });

    this.routeControl.on('routingerror', (e: any) => {
      console.error('Routing error:', e);
      this.routeInfo = null;
      this.showRouteInfo = false;
    });
  }

  private updateObjectMarkers(): void {
  // Clear existing object markers
  this.objectMarkers.forEach(m => this.map.removeLayer(m));
  this.objectMarkers = [];

  // Add new object markers
  this.objects.forEach(obj => {
    const marker = L.marker([obj.lat, obj.lng], {
      icon:
        obj.markerType === 'selected'
          ? this.createSelectedIcon()
          : obj.markerType === 'tour'
            ? this.createTourIcon()
            : obj.markerType
              ? this.createCustomIcon(obj.markerType)
              : this.createTourIcon()
    }).addTo(this.map);



    marker.on('click', () => {
      this.markerClicked.emit(obj);
    });


    if (obj.popupText) {
      marker.bindPopup(obj.popupText);
    }

    this.objectMarkers.push(marker);
  });

  // Fit bounds only if autoFitBounds is true AND we have objects AND no waypoints
  if (this.autoFitBounds && this.objects.length > 0 && this.waypoints.length === 0) {  // ← IZMENI OVO
    const bounds = L.latLngBounds(this.objects.map(o => [o.lat, o.lng]));
    this.map.fitBounds(bounds, { padding: [50, 50] });
  }
}


  private createCustomIcon(markerType?: 'selected' | 'tour' | 'user' | 'completed' | 'current' | 'locked'): L.Icon {
  let iconUrl = 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png';
  
  switch (markerType) {
    case 'user':
      iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png';
      break;
    case 'completed':
      iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png';
      break;
    case 'current':
      iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png';
      break;
    case 'locked':
      iconUrl = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-grey.png';
      break;
    default:
      iconUrl = 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-icon.png';
  }
  
  return L.icon({
    iconUrl: iconUrl,
    shadowUrl: 'https://unpkg.com/leaflet@1.6.0/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
}

  private createSelectedIcon(): L.Icon {
    return L.icon({
      iconUrl: 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  }

  private createTourIcon(): L.Icon {
    return L.icon({
      iconUrl: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32]
    });
  }


  private clearWaypointMarkers(): void {
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];
  }

  // PUBLIC METHODS

  public clearRoute(): void {
    if (this.routeControl) {
      this.map.removeControl(this.routeControl);
      this.routeControl = null;
      this.routeInfo = null;
      this.showRouteInfo = false;
    }
    this.clearWaypointMarkers();
  }

  public resetMarkers(): void {
    this.clearRoute();
    this.markers.forEach(m => this.map.removeLayer(m));
    this.markers = [];
    this.objectMarkers.forEach(m => this.map.removeLayer(m));
    this.objectMarkers = [];
  }

  public getDistanceText(): string {
    if (!this.routeInfo) return '';
    const km = (this.routeInfo.distance / 1000).toFixed(2);
    return `${km} km`;
  }

  public getDurationText(): string {
    if (!this.routeInfo) return '';
    const minutes = Math.round(this.routeInfo.duration / 60);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins} min`;
  }

  public setView(lat: number, lng: number, zoom: number = this.zoom): void {
  if (!this.map) return;
  this.map.setView([lat, lng], zoom);
}

}
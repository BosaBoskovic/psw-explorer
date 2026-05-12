import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TouristObject, TouristObjectCategoryUtil } from '../model/touristobject.model';
import { AdministrationService } from '../administration.service';
import { MapPoint } from 'src/app/shared/map/map.component';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tourist-object',
  templateUrl: './tourist-object.component.html',
  styleUrls: ['./tourist-object.component.css']
})
export class TouristObjectComponent implements OnInit {

  touristObjects: TouristObject[] = [];
  showForm: boolean = false;
  isEditing: boolean = false;
  selectedObject: TouristObject = this.getEmptyObject();

  showMapView: boolean = false;
  selectedObjectForMap: TouristObject | null = null;

  constructor(
    private service: AdministrationService,
    private snackBar: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.loadTouristObjects();
  }

  loadTouristObjects(): void {
    this.service.getTouristObjects().subscribe({
      next: (data) => {
        this.touristObjects = data.results;
      },
      error: (err) => {
        console.error('Error loading tourist objects:', err);
        this.snackBar.open('Error loading tourist objects.', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  onAddClicked(): void {
    this.isEditing = false;
    this.selectedObject = this.getEmptyObject();
    this.showForm = true;
    this.showMapView = false;
  }

  onEditClicked(obj: TouristObject): void {
    this.isEditing = true;
    this.selectedObject = { ...obj };
    this.showForm = true;
    this.showMapView = false;
  }

  onViewLocation(obj: TouristObject): void {
    this.gaService.event('view_object_map', 'interaction', obj.name);
    this.selectedObjectForMap = obj;
    this.showMapView = true;
    this.showForm = false;
  }

  closeMapView(): void {
    this.showMapView = false;
    this.selectedObjectForMap = null;
  }

  onFormCompleted(): void {
    this.showForm = false;
    this.selectedObject = this.getEmptyObject();
    this.loadTouristObjects();
  }

  deleteObject(id: number): void {
    if (confirm('Are you sure you want to delete this object?')) {
      if(this.selectedObject.id === id){
        this.isEditing = false;
        this.showForm = false;
      }

      this.service.deleteTouristObject(id).subscribe({
        next: () => {
          this.gaService.event('delete_tourist_object', 'admin_tourist_object', `ID: ${id}`);
          this.snackBar.open('Tourist object successfully deleted!', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadTouristObjects();
        },
        error: (err) => {
          console.error('Error deleting tourist object:', err);
          this.snackBar.open('Error deleting object. Please try again.', 'Close', {
            duration: 3000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  getCategoryLabel(category: string): string {
    return TouristObjectCategoryUtil.getLabel(category);
  }

  getMapPoints(): MapPoint[] {
    if (!this.selectedObjectForMap) return [];
    
    
    if (this.selectedObjectForMap.latitude === 0 && this.selectedObjectForMap.longitude === 0) {
      return [{
        lat: 45.2396,
        lng: 19.8227,
        label: this.selectedObjectForMap.name,
        popupText: 'Invalid coordinates - showing default location'
      }];
    }
    
    return [{
      lat: this.selectedObjectForMap.latitude,
      lng: this.selectedObjectForMap.longitude,
      label: this.selectedObjectForMap.name,
      popupText: `${this.selectedObjectForMap.name} - ${this.getCategoryLabel(this.selectedObjectForMap.category)}`
    }];
  }

  private getEmptyObject(): TouristObject {
    return {
      name: '',
      latitude: 45.2396,  // Default: Novi Sad
      longitude: 19.8227, // Default: Novi Sad
      category: 'other'
    };
  }
}
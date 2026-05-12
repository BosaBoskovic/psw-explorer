import { Component, EventEmitter, Input, OnInit, Output, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TouristObject, TouristObjectCategoryUtil } from '../model/touristobject.model';
import { AdministrationService } from '../administration.service';
import { MapPoint, MapComponent } from 'src/app/shared/map/map.component';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tourist-object-form',
  templateUrl: './tourist-object-form.component.html',
  styleUrls: ['./tourist-object-form.component.css']
})
export class TouristObjectFormComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() touristObject!: TouristObject;
  @Input() isEditMode: boolean = false;
  @Output() formCompleted = new EventEmitter<void>();
  @ViewChild(MapComponent) mapComponent!: MapComponent;

  objectForm!: FormGroup;
  categories = TouristObjectCategoryUtil.getAllCategories();

  constructor(
    private service: AdministrationService,
    private snackBar: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.objectForm = new FormGroup({
      name: new FormControl(this.touristObject?.name || '', [
        Validators.required,
        Validators.minLength(3)
      ]),
      latitude: new FormControl(this.touristObject?.latitude || 45.2396, [
        Validators.required,
        Validators.min(-90),
        Validators.max(90)
      ]),
      longitude: new FormControl(this.touristObject?.longitude || 19.8227, [
        Validators.required,
        Validators.min(-180),
        Validators.max(180)
      ]),
      category: new FormControl(this.touristObject?.category || 'other', [
        Validators.required
      ])
    });
  }

  ngAfterViewInit(): void {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['touristObject'] && this.objectForm && this.touristObject) {
      this.objectForm.patchValue({
        name: this.touristObject.name,
        latitude: this.touristObject.latitude,
        longitude: this.touristObject.longitude,
        category: this.touristObject.category
      });
    }
  }

  onMapClick(point: { lat: number; lng: number }): void {
    this.objectForm.patchValue({
      latitude: Math.round(point.lat * 1000000) / 1000000,
      longitude: Math.round(point.lng * 1000000) / 1000000
    });
    
    if (this.mapComponent) {
      this.mapComponent.resetMarkers();
    }
  }

  getMapPoints(): MapPoint[] {
    const lat = this.objectForm.get('latitude')?.value;
    const lng = this.objectForm.get('longitude')?.value;

    if (!lat || !lng || (lat === 0 && lng === 0)) {
      return [];
    }

    return [{
      lat: lat,
      lng: lng,
      label: this.objectForm.get('name')?.value || 'New Location',
      popupText: this.objectForm.get('name')?.value || 'Selected location'
    }];
  }

  onSubmit(): void {
    if (this.objectForm.invalid) {
      Object.keys(this.objectForm.controls).forEach(key => {
        this.objectForm.get(key)?.markAsTouched();
      });
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const formValue = this.objectForm.value;
    const objectToSave: TouristObject = {
      name: formValue.name,
      latitude: Number(formValue.latitude),
      longitude: Number(formValue.longitude),
      category: formValue.category
    };

    if (this.isEditMode && this.touristObject?.id) {
      objectToSave.id = this.touristObject.id;
    }

    if (this.isEditMode) {
      this.service.updateTouristObject(objectToSave).subscribe({
        next: () => {
          this.gaService.event('update_tourist_object', 'admin_tourist_object', objectToSave.name);
          this.snackBar.open('Tourist object successfully updated!', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.formCompleted.emit();
        },
        error: (err) => {
          console.error('Error updating:', err);
          const errorMessage = err.error?.errors 
            ? this.formatValidationErrors(err.error.errors)
            : 'Error updating object. Please try again.';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    } else {
      this.service.addTouristObject(objectToSave).subscribe({
        next: () => {
          this.gaService.event('create_tourist_object', 'admin_tourist_object', objectToSave.name);
          this.snackBar.open('Tourist object successfully created!', 'Close', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.formCompleted.emit();
        },
        error: (err) => {
          console.error('Error creating:', err);
          const errorMessage = err.error?.errors 
            ? this.formatValidationErrors(err.error.errors)
            : 'Error creating object. Please try again.';
          this.snackBar.open(errorMessage, 'Close', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  private formatValidationErrors(errors: any): string {
    const errorMessages: string[] = [];
    for (const key in errors) {
      if (errors.hasOwnProperty(key)) {
        errorMessages.push(...errors[key]);
      }
    }
    return errorMessages.join(', ');
  }

  onCancel(): void {
    this.formCompleted.emit();
  }

  getErrorMessage(fieldName: string): string {
    const control = this.objectForm.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return 'This field is required';
    }
    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} characters`;
    }
    if (control.errors['min']) {
      return `Minimum value is ${control.errors['min'].min}`;
    }
    if (control.errors['max']) {
      return `Maximum value is ${control.errors['max'].max}`;
    }
    return '';
  }
}
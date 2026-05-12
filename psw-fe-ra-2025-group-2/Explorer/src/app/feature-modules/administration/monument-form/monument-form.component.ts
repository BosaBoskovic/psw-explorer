import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Monument } from '../model/monument.model';
import { AdministrationService } from '../administration.service';
import { MapPoint, MapComponent } from 'src/app/shared/map/map.component';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

type MonumentInput = {
  id?: number | null;
  name?: string | null;
  description?: string | null;
  yearOfCreation?: number | string | null;
  state?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

@Component({
  selector: 'xp-monument-form',
  templateUrl: './monument-form.component.html',
  styleUrls: ['./monument-form.component.css']
})
export class MonumentFormComponent implements OnChanges, AfterViewInit {

  @Output() monumentUpdated = new EventEmitter<null>();
  @Input() monument: MonumentInput = {};
  @Input() shouldEdit: boolean = false;
  @ViewChild(MapComponent) mapComponent!: MapComponent;

  monumentForm: FormGroup;

  constructor(
    private service: AdministrationService,
    private snackBar: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) {
    const currentYear = new Date().getFullYear();

    this.monumentForm = new FormGroup({
      name: new FormControl('', [Validators.required, Validators.minLength(3)]),
      description: new FormControl('', [Validators.required, Validators.minLength(10)]),
      
      yearOfCreation: new FormControl('', [
        Validators.required, 
        Validators.max(currentYear) 
      ]),

      state: new FormControl('Active', [Validators.required]),
      latitude: new FormControl(45.2396, [
        Validators.required,
        Validators.min(-90),
        Validators.max(90)
      ]),
      longitude: new FormControl(19.8227, [
        Validators.required,
        Validators.min(-180),
        Validators.max(180)
      ])
    });
  }

  ngAfterViewInit(): void {}

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.monumentForm) return;
    if (!this.monument) return;

    this.monumentForm.reset();

    if (this.shouldEdit) {
      this.monumentForm.patchValue({
        name: this.monument.name || '',
        description: this.monument.description || '',
        yearOfCreation: this.monument.yearOfCreation || '',
        state: this.monument.state || 'Active',
        latitude: this.monument.latitude || 45.2396,
        longitude: this.monument.longitude || 19.8227
      });
      this.monumentForm.get('state')?.enable();
    } else {
      this.monumentForm.patchValue({
        state: 'Active',
        latitude: 45.2396,
        longitude: 19.8227
      });
      this.monumentForm.get('state')?.disable();
    }
  }

  onMapClick(point: { lat: number; lng: number }): void {
    this.monumentForm.patchValue({
      latitude: Math.round(point.lat * 1000000) / 1000000,
      longitude: Math.round(point.lng * 1000000) / 1000000
    });
    
    if (this.mapComponent) {
      this.mapComponent.resetMarkers();
    }
  }

  getMapPoints(): MapPoint[] {
    const lat = this.monumentForm.get('latitude')?.value;
    const lng = this.monumentForm.get('longitude')?.value;

    if (!lat || !lng || (lat === 0 && lng === 0)) {
      return [];
    }

    return [{
      lat: lat,
      lng: lng,
      label: this.monumentForm.get('name')?.value || 'New Monument',
      popupText: this.monumentForm.get('name')?.value || 'Selected location'
    }];
  }

  addMonument(): void {
    if (this.monumentForm.invalid) {
      Object.keys(this.monumentForm.controls).forEach(key => {
        this.monumentForm.get(key)?.markAsTouched();
      });
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const raw = this.monumentForm.getRawValue();

    const monument: Monument = {
      name: raw.name ?? "",
      description: raw.description ?? "",
      yearOfCreation: Number(raw.yearOfCreation ?? 0),
      state: "Active",
      latitude: Number(raw.latitude ?? 0),
      longitude: Number(raw.longitude ?? 0)
    };

    this.service.addMonument(monument).subscribe({
      next: () => {
        this.gaService.event('create_monument', 'admin_monument', monument.name);
        this.snackBar.open('Monument successfully created!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.monumentUpdated.emit();
      },
      error: (err) => {
        console.error('Error creating:', err);
        this.snackBar.open('Error creating monument. Please try again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  updateMonument(): void {
    if (this.monumentForm.invalid) {
      Object.keys(this.monumentForm.controls).forEach(key => {
        this.monumentForm.get(key)?.markAsTouched();
      });
      this.snackBar.open('Please fill in all required fields correctly.', 'Close', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    const raw = this.monumentForm.getRawValue();

    const monument: Monument = {
      id: this.monument?.id ?? undefined,
      name: raw.name ?? "",
      description: raw.description ?? "",
      yearOfCreation: Number(raw.yearOfCreation ?? 0),
      state: raw.state ?? "",
      latitude: Number(raw.latitude ?? 0),
      longitude: Number(raw.longitude ?? 0)
    };

    this.service.updateMonument(monument).subscribe({
      next: () => {
        this.gaService.event('update_monument', 'admin_monument', monument.name);
        this.snackBar.open('Monument successfully updated!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.monumentUpdated.emit();
      },
      error: (err) => {
        console.error('Error updating:', err);
        this.snackBar.open('Error updating monument. Please try again.', 'Close', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.monumentForm.get(fieldName);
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
      if (fieldName === 'yearOfCreation') {
        return 'Creation year cannot be in the future';
      }
      return `Maximum value is ${control.errors['max'].max}`;
    }
    
    return '';
  }
}
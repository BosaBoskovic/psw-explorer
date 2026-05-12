import { Component, Inject, OnInit, ViewChild, ElementRef } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { EncounterService } from '../../administration/encounter.service';
import { MapComponent } from 'src/app/shared/map/map.component';

export interface CreateEncounterDialogData {
  latitude: number;
  longitude: number;
  tourId: number;
  keyPointOrdinalNo: number;
}

@Component({
  selector: 'xp-create-encounter-dialog',
  templateUrl: './create-encounter-dialog.component.html',
  styleUrls: ['./create-encounter-dialog.component.css']
})
export class CreateEncounterDialogComponent implements OnInit {
  
  encounterForm: FormGroup;
  isCreating = false;

  isDragging = false;
  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  @ViewChild('imageMap') imageMap!: MapComponent;
  imagePoints: any[] = [];

  encounterTypes = [
    { value: 'Social', label: 'Social' },
    { value: 'Location', label: 'Hidden Location' },
    { value: 'Miscellaneous', label: 'Miscellaneous' }
  ];

  constructor(
    public dialogRef: MatDialogRef<CreateEncounterDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateEncounterDialogData,
    private fb: FormBuilder,
    private encounterService: EncounterService
  ) {
    this.encounterForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.required, Validators.maxLength(500)]],
      type: ['Miscellaneous', [Validators.required]],
      xp: [10, [Validators.required, Validators.min(1)]],
  
      requiredPeople: [5, [Validators.min(1)]],
      range: [10, [Validators.min(1)]],

      distanceTreshold: [5, [Validators.min(1)]],
      imageLatitude: [0],
      imageLongitude: [0]
    });

    this.encounterForm.get('type')?.valueChanges.subscribe(type => {
        this.updateValidators(type);
    });
  }

  ngOnInit(): void {}

  updateValidators(type: string) {
      const latCtrl = this.encounterForm.get('imageLatitude');
      const lngCtrl = this.encounterForm.get('imageLongitude');
      
      if (type === 'Location') {
          latCtrl?.setValidators([Validators.required]);
          lngCtrl?.setValidators([Validators.required]);
      } else {
          latCtrl?.clearValidators();
          lngCtrl?.clearValidators();
      }
      latCtrl?.updateValueAndValidity();
      lngCtrl?.updateValueAndValidity();
  }

  onImageMapClick(event: any): void {
    if (this.imageMap) this.imageMap.resetMarkers();
    const lat = event.lat;
    const lon = event.lng !== undefined ? event.lng : event.lon;
    
    this.imagePoints = [{ lat: lat, lng: lon }];
    
    this.encounterForm.patchValue({ 
        imageLatitude: lat, 
        imageLongitude: lon 
    });
  }

  triggerFilePicker(): void {
    this.fileInput?.nativeElement.click();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.setSelectedFile(input.files[0]);
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    this.setSelectedFile(file);
  }

  private setSelectedFile(file: File): void {
    if (file.size > 10 * 1024 * 1024) {
      alert('File is too large (Max 10MB)');
      return;
    }
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    this.selectedImageFile = file;
    this.imagePreviewUrl = URL.createObjectURL(file);
  }

  clearImage(): void {
    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);
    this.imagePreviewUrl = null;
    this.selectedImageFile = null;
  }

  onCreate(): void {
    if (!this.encounterForm.valid) return;
    
    const formVal = this.encounterForm.value;

    if (formVal.type === 'Location' && !this.selectedImageFile) {
        alert("Please upload an image for the Hidden Location encounter.");
        return;
    }
    
    if (formVal.type === 'Location' && (formVal.imageLatitude === 0 || !formVal.imageLatitude)) {
         alert("Please mark the location on the map.");
         return;
    }

    this.isCreating = true;

    const finalizeCreation = (imageUrl: string) => {
        const encounterData: any = {
            name: formVal.name,
            description: formVal.description,
            type: formVal.type,
            XP: formVal.xp,
            latitude: this.data.latitude,
            longitude: this.data.longitude
        };

        if (formVal.type === 'Social') {
            encounterData.requiredPeople = formVal.requiredPeople;
            encounterData.range = formVal.range;
        }

        if (formVal.type === 'Location') {
            encounterData.imageUrl = imageUrl;
            encounterData.imageLatitude = formVal.imageLatitude;
            encounterData.imageLongitude = formVal.imageLongitude;
            encounterData.distanceTreshold = formVal.distanceTreshold;
        }

        this.dialogRef.close(encounterData);
        this.isCreating = false;
    };

    if (formVal.type === 'Location' && this.selectedImageFile) {
        this.encounterService.uploadEncounterImage(this.selectedImageFile).subscribe({
            next: (path) => {
                finalizeCreation(path);
            },
            error: (err) => {
                console.error("Upload failed", err);
                alert("Failed to upload image.");
                this.isCreating = false;
            }
        });
    } else {
        finalizeCreation('');
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
import { Component, EventEmitter, Input, OnInit, OnChanges, SimpleChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { KeyPoint } from '../models/key-point.model';
import { MapPoint } from 'src/app/shared/map/map.component';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TourService } from '../services/tour.service';
import { MapService } from 'src/app/shared/map/map.service';
import { Encounter } from '../models/encounter.model';
import { CreateEncounterDialogComponent } from '../create-encounter-dialog/create-encounter-dialog.component';
import { environment } from 'src/env/environment';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'xp-key-point-form',
  templateUrl: './key-point-form.component.html',
  styleUrls: ['./key-point-form.component.css']
})
export class KeyPointFormComponent implements OnInit, OnChanges {
  @Input() keyPoint?: KeyPoint;
  @Input() latitude?: number;
  @Input() longitude?: number;
  @Input() tourId?: number;
  
  @Output() saved = new EventEmitter<KeyPoint>();
  @Output() cancelled = new EventEmitter<void>();

  @Output() filesSelected = new EventEmitter<Event>();
  @Output() uploadImages = new EventEmitter<void>();
  @Output() setCover = new EventEmitter<string>();
  @Output() removeImageClicked = new EventEmitter<{ id?: number; url: string }>();

  @Input() uploadDisabled = false;
  @Input() coverDisabled = false;
  @Input() removeDisabled = false;

  @Input() isCoverFn?: (url: string) => boolean;

  isCover(url: string): boolean {
    return this.isCoverFn ? this.isCoverFn(url) : false;
  }

  hasExistingRequest = false;
  isDragging = false;
  uploading = false;  

  activeEncounters: Encounter[] = [];
  usedEncounterIds: number[] = []; // Globalna lista zauzetih ID-eva
  isLoadingEncounters = false;

  keyPointForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    latitude: new FormControl<number | null>(null, [Validators.required]),
    longitude: new FormControl<number | null>(null, [Validators.required]),
    imageUrl: new FormControl(''),
    secretText: new FormControl('', [Validators.required]),
    suggestForPublicUse: new FormControl(false),
    encounterId: new FormControl<number | null>(null),
    isEncounterRequired: new FormControl(false)
  });

  constructor(
    private authService: AuthService,
    private gaService: GoogleAnalyticsService,
    private tourService: TourService,
    private mapService: MapService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    if(this.tourId) {
        this.loadData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['keyPoint'] && !changes['keyPoint'].firstChange) {
      this.initializeForm();
      this.loadData();
    }
    
    if (changes['tourId'] && !changes['tourId'].firstChange && this.tourId) {
        this.loadData();
    }
    
    if ((changes['latitude'] || changes['longitude']) && this.keyPointForm) {
      if (this.latitude !== undefined && this.longitude !== undefined) {
        this.keyPointForm.patchValue({
          latitude: this.latitude,
          longitude: this.longitude
        });
      }
    }
  }

  // === GLAVNA LOGIKA FILTRIRANJA ===
  get availableEncounters(): Encounter[] {
    if (!this.activeEncounters) return [];

    return this.activeEncounters.filter(encounter => {
      const encId = Number(encounter.id);
      
      // 1. Da li je ovaj encounter zauzet negde u sistemu?
      const isUsedGlobally = this.usedEncounterIds.includes(encId);

      // 2. Da li je zauzet baš od strane MENE (tačke koju trenutno editujem)?
      // Ako editujem tačku koja već ima Encounter X, on mora ostati vidljiv u listi.
      const isUsedByMe = this.keyPoint && this.keyPoint.encounterId === encId;

      if (isUsedByMe) {
          return true; // Prikaži ga jer je moj
      }

      if (isUsedGlobally) {
          return false; // Sakrij ga jer ga koristi neko drugi
      }

      return true; // Slobodan je
    });
  }
  // =================================

  private initializeForm(): void {
    if (this.keyPoint) {
      this.hasExistingRequest = 
        this.keyPoint.publicStatus === 'Pending' || 
        this.keyPoint.publicStatus === 'Approved';
      
      this.keyPointForm.patchValue({
        name: this.keyPoint.name,
        description: this.keyPoint.description,
        latitude: this.keyPoint.latitude,
        longitude: this.keyPoint.longitude,
        imageUrl: this.keyPoint.imageUrl || '',
        secretText: this.keyPoint.secretText || '',
        suggestForPublicUse: this.hasExistingRequest,
        encounterId: this.keyPoint.encounterId || null,
        isEncounterRequired: this.keyPoint.isEncounterRequired || false
      });  
      
      const checkboxControl = this.keyPointForm.get('suggestForPublicUse');
      
      if (this.hasExistingRequest) {
        checkboxControl?.disable();
      } else {
        checkboxControl?.enable();
      }
    } else {
      this.hasExistingRequest = false;
      this.keyPointForm.reset(); 
      this.keyPointForm.patchValue({
        suggestForPublicUse: false,
        isEncounterRequired: false,
        name: '', description: '', imageUrl: '', secretText: ''
      });
      
      if (this.latitude !== undefined && this.longitude !== undefined) {
        this.keyPointForm.patchValue({
          latitude: this.latitude,
          longitude: this.longitude
        });
      }
      
      this.keyPointForm.get('suggestForPublicUse')?.enable();
    }
  }

  loadData(): void {
    this.isLoadingEncounters = true;

    // Učitavamo PARALELNO:
    // 1. Sve aktivne encountere (definicije)
    // 2. Listu ID-eva koji su već zauzeti u KeyPointovima
    forkJoin({
      encounters: this.tourService.getActiveEncounters(),
      usedIds: this.tourService.getUsedEncounterIds()
    }).subscribe({
      next: (result) => {
        this.activeEncounters = result.encounters;
        this.usedEncounterIds = result.usedIds; // Ovde dobijamo [14, 15, 20...]

        // Console log za proveru (možeš obrisati kasnije)
        console.log('Active Encounters:', this.activeEncounters.length);
        console.log('Globally Used IDs:', this.usedEncounterIds);
        
        this.isLoadingEncounters = false;
      },
      error: (err) => {
        console.error('Failed to load encounter data:', err);
        this.isLoadingEncounters = false;
        // Fallback: Ako pukne učitavanje zauzetih, bar prikaži sve
        this.tourService.getActiveEncounters().subscribe(enc => {
             this.activeEncounters = enc;
             this.usedEncounterIds = [];
        });
      }
    });
  }

  save(): void {
    if (!this.keyPointForm.valid) {
      this.keyPointForm.markAllAsTouched();
      return;
    }

    const formValue = this.keyPointForm.getRawValue();
    const keyPoint: KeyPoint = {
      id: this.keyPoint?.id,
      ordinalNo: this.keyPoint?.ordinalNo || 1,
      name: formValue.name || '',
      description: formValue.description || '',
      latitude: Number(Number(formValue.latitude).toFixed(6)),
      longitude: Number(Number(formValue.longitude).toFixed(6)),
      imageUrl: formValue.imageUrl || '',
      secretText: formValue.secretText || '',
      authorId: this.authService.user$.value.id, 
      suggestForPublicUse: formValue.suggestForPublicUse || false,
      encounterId: formValue.encounterId || undefined,
      isEncounterRequired: formValue.isEncounterRequired || false
    };

    const lat = keyPoint.latitude;
    const lon = keyPoint.longitude;

    if (lat !== null && lat !== undefined && lon !== null && lon !== undefined) {
      this.mapService.reverseSearch(lat, lon).subscribe({
        next: (res: any) => {
          if (res) {
            keyPoint.osmClass = res.class || res.osm_class || keyPoint.osmClass;
            keyPoint.osmType = res.type || res.osm_type || keyPoint.osmType;
          }
          this.saved.emit(keyPoint);
        },
        error: (err) => {
          console.warn('Reverse search failed', err);
          this.saved.emit(keyPoint);
        }
      });
    } else {
      this.saved.emit(keyPoint);
    }
  }

  cancel(): void {
    this.cancelled.emit();
  }

  onMapClick(coords: { lat: number; lng: number }): void {
    this.gaService.event('set_keypoint_location', 'authoring', 'Map Click');
    this.keyPointForm.patchValue({
      latitude: coords.lat,
      longitude: coords.lng
    });
  }

  getCurrentPointForMap(): MapPoint[] {
    const lat = this.keyPointForm.value.latitude;
    const lng = this.keyPointForm.value.longitude;
    
    if (lat != null && lng != null) {
      return [{
        lat: lat,
        lng: lng,
        label: this.keyPointForm.value.name || 'Current Location',
        popupText: 'Click on map to change location'
      }];
    }
    return [];
  }

  getStatusLabel(status: string | undefined): string {
    if (!status) return '';
    switch (status.toLowerCase()) {
      case 'pending': return 'Awaiting Approval';
      case 'approved': return 'Approved for Public Use';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  }

  getStatusIcon(status: string | undefined): string {
    if (!status) return 'help';
    switch (status.toLowerCase()) {
      case 'pending': return 'schedule';
      case 'approved': return 'check_circle';
      case 'rejected': return 'cancel';
      default: return 'help';
    }
  }

  isCheckboxDisabled(): boolean {
    return this.keyPointForm.get('suggestForPublicUse')?.disabled || false;
  }

  getCheckboxTooltip(): string {
    if (this.keyPoint?.publicStatus === 'Pending') return 'Request is already pending approval';
    if (this.keyPoint?.publicStatus === 'Approved') return 'This keypoint is already approved for public use';
    if (this.keyPoint?.publicStatus === 'Rejected') return 'Previous request was rejected. You can submit a new one.';
    return '';
  }

  openCreateEncounterDialog(): void {
    if (!this.tourId) {
      this.snackBar.open('Tour ID is missing', 'Close', { duration: 3000 });
      return;
    }
    const latitude = this.keyPointForm.value.latitude;
    const longitude = this.keyPointForm.value.longitude;
    
    if (latitude === null || longitude === null) {
      this.snackBar.open('Please set KeyPoint location first', 'Close', { duration: 3000 });
      return;
    }

    const dialogRef = this.dialog.open(CreateEncounterDialogComponent, {
      width: '500px',
      data: {
        latitude: latitude, 
        longitude: longitude, 
        tourId: this.tourId, 
        keyPointOrdinalNo: this.keyPoint?.ordinalNo || 1
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createEncounter(result);
      }
    });
  }

  private createEncounter(encounterData: Partial<Encounter>): void {
    if (!this.tourId) return;
    const ordinalNo = this.keyPoint?.ordinalNo || 1;
    const formValue = this.keyPointForm.value;
    
    if (formValue.latitude === null || formValue.longitude === null) {
      this.snackBar.open('Latitude and Longitude are required', 'Close', { duration: 3000 });
      return;
    }

    const encounterWithLocation = {
      ...encounterData, 
      latitude: formValue.latitude, 
      longitude: formValue.longitude 
    };

    this.tourService.createEncounterFromKeyPoint(this.tourId, ordinalNo, encounterWithLocation)
      .subscribe({
        next: (createdEncounter) => {
          this.snackBar.open('Encounter created successfully!', 'Close', { duration: 3000 });
          
          this.keyPointForm.patchValue({ 
            encounterId: createdEncounter.id, 
            isEncounterRequired: false 
          });

          this.loadData();
        },
        error: (err) => {
          console.error('Failed to create encounter:', err);
          this.snackBar.open(
            err.error?.error || err.error?.message || 'Failed to create encounter', 
            'Close', 
            { duration: 5000 }
          );
        }
      });
  }

  onImageSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.uploading = true;

    this.tourService.uploadKeyPointImage(file).pipe(
      finalize(() => { 
        this.uploading = false; 
        this.isDragging = false; 
      })
    ).subscribe({
      next: (url: string) => { 
        this.keyPointForm.patchValue({ imageUrl: url }); 
        input.value = ''; 
      },
      error: (err: HttpErrorResponse) => {
        console.error('Upload failed', err.status, err.error, err.message);
      }
    });
  }

  onDragOver(e: DragEvent) { 
    e.preventDefault(); 
    this.isDragging = true; 
  }

  onDragLeave(e: DragEvent) { 
    e.preventDefault(); 
    this.isDragging = false; 
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragging = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) this.onFileDropped(file);
  }

  private onFileDropped(file: File) {
    this.uploading = true;

    this.tourService.uploadKeyPointImage(file).pipe(
      finalize(() => { 
        this.uploading = false; 
        this.isDragging = false; 
      })
    ).subscribe({
      next: (url: string) => { 
        this.keyPointForm.patchValue({ imageUrl: url }); 
      },
      error: (err: HttpErrorResponse) => {
        console.error('Upload failed', err.status, err.error, err.message);
      }
    });
  }

  triggerFilePicker(fileInput: HTMLInputElement) { 
    fileInput.click(); 
  }

  removeImage() { 
    this.keyPointForm.patchValue({ imageUrl: '' }); 
  }

  resolveImg(url: string): string {
    if (!url) return '';
    const u = url.trim();
    if (u.startsWith('http://') || u.startsWith('https://') || u.startsWith('data:')) return u;

    const host = (environment.apiHost || '')
      .replace(/\/$/, '')
      .replace(/\/api$/i, '');

    return `${host}${u.startsWith('/') ? '' : '/'}${u}`;
  }
}
import { Component, ElementRef, OnInit, ViewChild, OnDestroy, AfterViewInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { EncounterService } from '../../administration/encounter.service';
import { CreateEncounterDto, TouristProgressDto } from '../../administration/model/create-encounter.model';
import { MapComponent } from 'src/app/shared/map/map.component';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

import { TourService } from 'src/app/feature-modules/tour-authoring/services/tour.service'; 
import { BlogService } from 'src/app/feature-modules/blog/blog.service';

import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';
import { BlogPost } from 'src/app/feature-modules/blog/model/blog.model'; 

type EncounterType = 'Social' | 'Location' | 'Miscellaneous';

@Component({
  selector: 'app-create-encounter',
  templateUrl: './create-encounter.component.html',
  styleUrls: ['./create-encounter.component.css']
})
export class CreateEncounterComponent implements OnInit, OnDestroy, AfterViewInit {
  loading = true;
  submitting = false;

  progress: TouristProgressDto | null = null;
  errorMsg: string | null = null;
  user: User | null = null;

  successMsg: string | null = null;
  private successTimeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly requiredLevel = 10;
  
  readonly levelForTour = 20;
  readonly levelForBlog = 30;
  
  myTours: Tour[] = [];
  myBlogs: BlogPost[] = [];

  // map markers
  points: any[] = [];
  imagePoints: any[] = [];

  // upload state
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('mainMap') mainMap?: MapComponent;
  @ViewChild('imageMap') imageMap?: MapComponent;

  isDragging = false;
  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;
  selectedImageBase64: string | null = null;

  tooltipsEnabled = true;
  private tooltipsShown = {
    xp: false,
    unlock: false,
    form: false
  };

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    type: ['Miscellaneous' as EncounterType, [Validators.required]],
    xp: [10 as number, [Validators.required, Validators.min(1)]],

    latitude: [null as number | null, [Validators.required]],
    longitude: [null as number | null, [Validators.required]],

    requiredPeople: [null as number | null],
    range: [null as number | null],

    imageUrl: ['' as string],
    imageLatitude: [null as number | null],
    imageLongitude: [null as number | null],
    distanceTreshold: [5 as number | null],

    favoriteTourId: [null as number | null],
    favoriteBlogId: [null as number | null]
  });

  constructor(
    private fb: FormBuilder,
    private service: EncounterService,
    private router: Router,
    private tooltipService: TooltipService,
    private helpService: HelpService,
    private authService: AuthService,
    private tourService: TourService,
    private blogService: BlogService
  ) {}

  ngOnDestroy(): void {
    if (this.successTimeoutId) {
      clearTimeout(this.successTimeoutId);
      this.successTimeoutId = null;
    }
    if (this.imagePreviewUrl) {
      URL.revokeObjectURL(this.imagePreviewUrl);
      this.imagePreviewUrl = null;
    }
  }

  get canCreate(): boolean {
    return (this.progress?.level ?? 0) >= this.requiredLevel;
  }

  ngOnInit(): void {
    this.helpService.getHelpSettings().subscribe({
      next: (settings) => {
        this.tooltipsEnabled = settings.showTooltips;
      }
    });

    this.authService.user$.subscribe(u => {
      this.user = u;
      
      this.loadProgressAndRewards();
    });

    this.form.get('type')!.valueChanges.subscribe((t) => {
      this.applyTypeRules((t ?? 'Miscellaneous') as EncounterType);
    });
    this.applyTypeRules(this.form.get('type')!.value ?? 'Miscellaneous');
  }

  private loadProgressAndRewards(): void {
    if (!this.user || this.user.role !== 'tourist') return;

    this.loading = true;
    this.service.getMyProgress().subscribe({
      next: (p) => {
        this.progress = p;
        this.loading = false;
        
        this.checkLevelAndLoadBonuses(p.level);
      },
      error: () => {
        this.errorMsg = 'Error loading progress.';
        this.loading = false;
      }
    });
  }

  private checkLevelAndLoadBonuses(level: number): void {
    if (!this.user) return;

    if (level >= this.levelForTour) {
       this.tourService.getMyTours().subscribe({
           next: (tours: any[]) => {
             this.myTours = tours; 
           },
           error: () => console.log('Failed to load my tours')
       });
    }

    if (level >= this.levelForBlog) {
       this.blogService.getAllBlogs().subscribe({
           next: (blogs) => this.myBlogs = blogs,
           error: () => console.log('Failed to load all blogs')
       });
    }
  }

  ngAfterViewInit(): void {
    if (this.user?.role !== 'tourist') return;

    setTimeout(() => {
        if (!this.loading && this.progress && this.tooltipsEnabled) {
            if (!this.tooltipsShown.xp) {
            this.showTooltip('CHALLENGES_XP');
            this.tooltipsShown.xp = true;
            }

            setTimeout(() => {
            if (!this.tooltipsShown.unlock) {
                this.showTooltip('CHALLENGES_UNLOCK');
                this.tooltipsShown.unlock = true;
            }
            }, 9000);

            if (this.canCreate) {
            setTimeout(() => {
                if (!this.tooltipsShown.form) {
                this.showTooltip('CHALLENGES_CREATE_FORM');
                this.tooltipsShown.form = true;
                }
            }, 18000);
            }
        }
    }, 1500);
  }

  private showTooltip(configKey: string): void {
    if (!this.tooltipsEnabled) return;
    if (this.user?.role !== 'tourist') return;
    
    const config = TOOLTIP_CONFIGS[configKey];
    if (config) {
      this.tooltipService.show(config, this.user?.role);
    }
  }

  private applyTypeRules(type: EncounterType): void {
    const requiredPeople = this.form.get('requiredPeople')!;
    const range = this.form.get('range')!;
    const imageLatitude = this.form.get('imageLatitude')!;
    const imageLongitude = this.form.get('imageLongitude')!;
    const distanceTreshold = this.form.get('distanceTreshold')!;

    requiredPeople.clearValidators();
    range.clearValidators();
    imageLatitude.clearValidators();
    imageLongitude.clearValidators();
    distanceTreshold.clearValidators();

    if (type === 'Social') {
      requiredPeople.setValidators([Validators.required, Validators.min(1)]);
      range.setValidators([Validators.required, Validators.min(1)]);
    }

    if (type === 'Location') {
      imageLatitude.setValidators([Validators.required]);
      imageLongitude.setValidators([Validators.required]);
      distanceTreshold.setValidators([Validators.required, Validators.min(5)]);
    } else {
      this.form.patchValue({
        imageLatitude: null,
        imageLongitude: null,
        distanceTreshold: 5,
        imageUrl: ''
      });
      this.clearImageInternal();
      this.imagePoints = [];
      this.imageMap?.resetMarkers?.();
    }

    requiredPeople.updateValueAndValidity({ emitEvent: false });
    range.updateValueAndValidity({ emitEvent: false });
    imageLatitude.updateValueAndValidity({ emitEvent: false });
    imageLongitude.updateValueAndValidity({ emitEvent: false });
    distanceTreshold.updateValueAndValidity({ emitEvent: false });
  }

  onMapClick(event: any): void {
    this.mainMap?.resetMarkers?.();
    const lat = event.lat;
    const lon = event.lng !== undefined ? event.lng : event.lon;
    this.points = [{ lat, lng: lon }];
    this.form.patchValue({ latitude: lat, longitude: lon });
  }

  onImageMapClick(event: any): void {
    this.imageMap?.resetMarkers?.();
    const lat = event.lat;
    const lon = event.lng !== undefined ? event.lng : event.lon;
    this.imagePoints = [{ lat, lng: lon }];
    this.form.patchValue({ imageLatitude: lat, imageLongitude: lon });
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
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      alert('File is too large. Max allowed is 10MB.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.');
      return;
    }
    this.selectedImageFile = file;
    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);
    this.imagePreviewUrl = URL.createObjectURL(file);
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedImageBase64 = reader.result as string;
      this.form.patchValue({ imageUrl: this.selectedImageBase64 ?? '' });
    };
    reader.onerror = () => {
      this.selectedImageBase64 = null;
      this.form.patchValue({ imageUrl: '' });
      alert('Cannot load the image. Please try again.');
    };
    reader.readAsDataURL(file);
  }

  private clearImageInternal(): void {
    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);
    this.imagePreviewUrl = null;
    this.selectedImageFile = null;
    this.selectedImageBase64 = null;
    this.form.patchValue({ imageUrl: '' });
  }

  clearImage(): void {
    this.clearImageInternal();
  }

  get displayedImageUrl(): string | null {
    if (this.imagePreviewUrl) return this.imagePreviewUrl;
    const url = this.form.get('imageUrl')?.value;
    return (typeof url === 'string' && url.trim().length > 0) ? url : null;
  }

  hasImageForLocation(): boolean {
    return typeof this.selectedImageBase64 === 'string' && this.selectedImageBase64.trim().length > 0;
  }

  submit(): void {
    this.errorMsg = null;
    this.successMsg = null;

    if (!this.canCreate) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.value;
    const type = (v.type ?? 'Miscellaneous') as EncounterType;

    if (type === 'Location' && !this.hasImageForLocation()) {
      this.errorMsg = 'You must add a photo.';
      return;
    }

    const currentLevel = this.progress?.level ?? 0;
    
    // Provera da li sme da pošalje favorite
    const favoriteTourId = currentLevel >= this.levelForTour ? (v.favoriteTourId ?? undefined) : undefined;
    const favoriteBlogId = currentLevel >= this.levelForBlog ? (v.favoriteBlogId ?? undefined) : undefined;

    const dto: CreateEncounterDto = {
      name: v.name!,
      description: v.description!,
      type: type,
      latitude: Number(v.latitude),
      longitude: Number(v.longitude),
      xp: Number(v.xp),
      requiredPeople: type === 'Social' ? (v.requiredPeople ?? undefined) : undefined,
      range: type === 'Social' ? (v.range ?? undefined) : undefined,
      imageUrl: type === 'Location' ? (this.selectedImageBase64 ?? undefined) : undefined,
      imageLatitude: type === 'Location' ? (v.imageLatitude ?? undefined) : undefined,
      imageLongitude: type === 'Location' ? (v.imageLongitude ?? undefined) : undefined,
      distanceTreshold: type === 'Location' ? (v.distanceTreshold ?? undefined) : undefined,
      favoriteTourId: favoriteTourId,
      favoriteBlogId: favoriteBlogId
    };

    this.submitting = true;

    this.service.createByTourist(dto).subscribe({
      next: () => {
        this.submitting = false;
        this.successMsg = 'Encounter created successfully.';
        if (this.successTimeoutId) clearTimeout(this.successTimeoutId);
        this.resetFormToInitial();
        this.successTimeoutId = setTimeout(() => {
          this.successMsg = null;
          this.router.navigate(['/tourist/encounters']);
        }, 2500);
      },
      error: (err) => {
        this.submitting = false;
        this.errorMsg = err?.error ?? 'Try again.';
      }
    });
  }

  private resetFormToInitial(): void {
    this.form.reset({
      name: '',
      description: '',
      type: 'Miscellaneous' as EncounterType,
      xp: 10,
      latitude: null,
      longitude: null,
      requiredPeople: null,
      range: null,
      imageUrl: '',
      imageLatitude: null,
      imageLongitude: null,
      distanceTreshold: 5,
      favoriteTourId: null,
      favoriteBlogId: null
    });

    this.applyTypeRules('Miscellaneous');
    this.points = [];
    this.imagePoints = [];
    this.mainMap?.resetMarkers?.();
    this.imageMap?.resetMarkers?.();
    this.clearImageInternal();
    this.isDragging = false;
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }
  
  
  navigateToRewards(): void {
    this.router.navigate(['/tourist/my-rewards']);
  }
  
  navigateToRewardsInfo(): void {
    this.router.navigate(['/tourist/rewards-info']);
  }
}

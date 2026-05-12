import { Component, OnInit } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { TourService } from "../services/tour.service";
import { ActivatedRoute, Router, RouterEvent } from "@angular/router";
import { Tour, TourStatus,TransportType, TourDuration } from "../models/tour.model";
import { KeyPoint } from "../models/key-point.model";
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { MapPoint } from "src/app/shared/map/map.component";
import { TourEquipmentItem } from "../models/tour-equipment-item.model";
import { of, switchMap } from "rxjs";
import { PublicKeyPointService } from "../services/public-key-point.service";
import { environment } from "src/env/environment";
import { KeyPointImage } from "../models/key-point.model";
import { TourEnvironmentType, FoodType, AdventureLevel, ActivityType, SuitableFor } from '../../marketplace/model/tour-filter.model';


import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
    selector: 'xp-tour-form',
    templateUrl: './tour-form.component.html',
    styleUrls: ['./tour-form.component.css']
})
export class TourFormComponent implements OnInit {
    editMode = false;
    tourId?: number;
    currentTour?: Tour;
    isArchived = false;
    deletingImageId: number | null = null;

    keyPoints: KeyPoint[] = [];
    mapPoints: MapPoint[] = [];
    tempMarker?: MapPoint;
    routeLength: number = 0; 
    
    showKeyPointForm = false;
    selectedKeyPoint?: KeyPoint;
    selectedKeyPointFiles: File[] = [];
    keyPointImagesUploading = false;
    settingTourCover = false;
    private apiRoot = environment.apiHost.replace(/\/api\/?$/, '');
    clickedLatitude?: number;
    clickedLongitude?: number;
  
    equipment: TourEquipmentItem[] = [];
    selectedEquipmentIds: number[] = [];
    equipmentLoading = false;

    // Expose enums for template
    TourEnvironmentType = TourEnvironmentType;
    FoodType = FoodType;
    AdventureLevel = AdventureLevel;
    ActivityType = ActivityType;
    SuitableFor = SuitableFor;

    // Lists for dropdowns
    environmentTypes = [
        { value: TourEnvironmentType.Urban, label: 'Urban' },
        { value: TourEnvironmentType.Nature, label: 'Nature' },
        { value: TourEnvironmentType.Mixed, label: 'Mixed' }
    ];

    foodTypes = [
        { value: FoodType.Vegetarian, label: 'Vegetarian' },
        { value: FoodType.Vegan, label: 'Vegan' },
        { value: FoodType.GlutenFree, label: 'Gluten Free' },
        { value: FoodType.LocalCuisine, label: 'Local Cuisine' },
        { value: FoodType.FastFood, label: 'Fast Food' },
        { value: FoodType.Finedining, label: 'Fine Dining' },
        { value: FoodType.StreetFood, label: 'Street Food' }
    ];

    adventureLevels = [
        { value: AdventureLevel.Low, label: 'Low' },
        { value: AdventureLevel.Medium, label: 'Medium' },
        { value: AdventureLevel.High, label: 'High' }
    ];

    activityTypes = [
        { value: ActivityType.Adrenaline, label: 'Adrenaline' },
        { value: ActivityType.Cultural, label: 'Cultural' },
        { value: ActivityType.Relaxing, label: 'Relaxing' }
    ];

    suitableForOptions = [
        { value: SuitableFor.Students, label: 'Students' },
        { value: SuitableFor.Children, label: 'Children' },
        { value: SuitableFor.Elderly, label: 'Elderly' },
        { value: SuitableFor.Families, label: 'Families' },
        { value: SuitableFor.Adults, label: 'Adults' }
    ];

    selectedSuitableFor: SuitableFor[] = [];
    selectedFoodTypes: FoodType[] = [];
    selectedActivityTypes: ActivityType[] = [];

    tourForm = new FormGroup({
        name: new FormControl('', [Validators.required]),
        description: new FormControl('', [Validators.required]),
        difficulty: new FormControl<number | null>(null, [Validators.required]),
        tags: new FormControl(''),
        price: new FormControl<number | null>(null),

        walkingMinutes: new FormControl<number | null>(null),
        bicycleMinutes: new FormControl<number | null>(null),
        carMinutes: new FormControl<number | null>(null),

        environmentType: new FormControl<number | null>(null),
        adventureLevel: new FormControl<number | null>(null)
    });
    goBack() {
        window.history.back();
    }
  
    constructor(
        private tourService: TourService,
        private router: Router,
        private route: ActivatedRoute,
        private publicKeyPointService: PublicKeyPointService,
        private gaService: GoogleAnalyticsService
    ) {}

    ngOnInit(): void {
        this.route.paramMap.subscribe(params => {
            const id = params.get('id');
            if(id){
                this.editMode = true;
                this.tourId = +id;

                this.tourService.getTour(this.tourId).subscribe(t => {
                  this.currentTour = t;
                  this.isArchived = t.status === TourStatus.Archived;

                const walking = t.durations?.find(d => d.transportType === TransportType.Walking)?.minutes ?? null;
                const bicycle = t.durations?.find(d => d.transportType === TransportType.Bicycle)?.minutes ?? null;
                const car = t.durations?.find(d => d.transportType === TransportType.Car)?.minutes ?? null;
                
                this.tourForm.patchValue({
                    name: t.name, 
                    description: t.description,
                    difficulty: t.difficulty,
                    tags: (t.tags || []).join(', '),
                    price:t.price,
                    walkingMinutes: walking,
                    bicycleMinutes: bicycle,
                    carMinutes: car,
                    environmentType: t.environmentType || null,
                    adventureLevel: t.adventureLevel || null
               });

                this.selectedSuitableFor = t.suitableFor || [];
                this.selectedFoodTypes = t.foodTypes || [];
                this.selectedActivityTypes = t.activityTypes || [];

                    if (this.isArchived) {
                        this.tourForm.disable();
                    }

                    if (t.keyPoints && t.keyPoints.length > 0) {
                        this.keyPoints = t.keyPoints
                            .filter(kp => kp != null && kp.name && kp.latitude != null && kp.longitude != null)
                            .sort((a, b) => a.ordinalNo - b.ordinalNo);
                        this.updateMapPoints();
                    }

                    this.loadEquipmentForTour(this.tourId!);
                });
            }
            else {
                this.editMode = false;
                this.loadAllEquipmentForCreate();
            }
        });
    }

    private loadEquipmentForTour(tourId: number): void {
        this.equipmentLoading = true;

        this.tourService.getEquipmentForTour(tourId).subscribe({
            next: (items) => {
                this.equipment = items || [];
                this.selectedEquipmentIds = this.equipment
                    .filter(e => e.isRequiredForTour)
                    .map(e => e.id);
                this.equipmentLoading = false;
            },
            error: (err) => {
                console.error('Error loading equipment:', err);
                this.equipmentLoading = false;
            }
        });
    }

    onEquipmentToggled(id: number, checked: boolean): void {
        if (checked) {
            if (!this.selectedEquipmentIds.includes(id)) {
                this.selectedEquipmentIds.push(id);
            }
        } else {
            this.selectedEquipmentIds = this.selectedEquipmentIds.filter(x => x !== id);
        }
    }

    toggleSuitableFor(value: SuitableFor): void {
        const index = this.selectedSuitableFor.indexOf(value);
        if (index === -1) {
            this.selectedSuitableFor.push(value);
        } else {
            this.selectedSuitableFor.splice(index, 1);
        }
    }

    toggleFoodType(value: FoodType): void {
        const index = this.selectedFoodTypes.indexOf(value);
        if (index === -1) {
            this.selectedFoodTypes.push(value);
        } else {
            this.selectedFoodTypes.splice(index, 1);
        }
    }

    toggleActivityType(value: ActivityType): void {
        const index = this.selectedActivityTypes.indexOf(value);
        if (index === -1) {
            this.selectedActivityTypes.push(value);
        } else {
            this.selectedActivityTypes.splice(index, 1);
        }
    }

    private updateMapPoints(): void {
        this.mapPoints = this.keyPoints
            .filter(kp => kp != null && kp.latitude != null && kp.longitude != null)
            .map((kp, index) => ({
                lat: kp.latitude,
                lng: kp.longitude,
                label: `${index + 1}. ${kp.name}`,
                popupText: `<strong>${kp.name}</strong><br>${kp.description}`
            }));
        
        if (this.clickedLatitude !== undefined && this.clickedLongitude !== undefined && this.showKeyPointForm) {
            this.tempMarker = {
                lat: this.clickedLatitude,
                lng: this.clickedLongitude,
                label: 'New/Editing',
                popupText: '<strong>Unsaved Point</strong><br>Click Save to add this point'
            };
        } else {
            this.tempMarker = undefined;
        }
    }

    onMapClick(coords: { lat: number; lng: number }): void {
        if (this.isArchived) {
            alert('Tour is archived and cannot be modified.');
            return;
        }
        
        this.clickedLatitude = coords.lat;
        this.clickedLongitude = coords.lng;
        
        if (!this.showKeyPointForm) {
            this.selectedKeyPoint = undefined;
            this.showKeyPointForm = true;
        }
        
        this.updateMapPoints();
    }

    addNewKeyPoint(): void {
        if (this.isArchived) {
            alert('Tour is archived and cannot be modified.');
            return;
        }
        
        this.selectedKeyPoint = undefined;
        this.clickedLatitude = undefined;
        this.clickedLongitude = undefined;
        this.showKeyPointForm = true;
        this.updateMapPoints();
    }

    onRouteCalculated(routeInfo: { distance: number; duration: number }): void {
        this.routeLength = routeInfo.distance;
        console.log('Route calculated:', this.routeLength, 'meters');
        
        if (this.tourId && this.editMode && this.keyPoints.length >= 2) {
            this.saveTourLength();
        }
    }

    private saveTourLength(): void {
        if (!this.tourId || !this.currentTour) return;
        
        const payload = {
            name: this.currentTour.name,
            description: this.currentTour.description,
            difficulty: this.currentTour.difficulty,
            tags: this.currentTour.tags || [],
            price: this.currentTour.price,
            lengthKm: this.routeLength > 0 ? this.routeLength / 1000 : 0
        };
        
        this.tourService.updateTour(this.tourId, payload).subscribe({
            next: () => {
                console.log('Tour length auto-saved:', payload.lengthKm, 'km');
            },
            error: (err) => {
                console.error('Error auto-saving tour length:', err);
            }
        });
    }

    onKeyPointSaved(keyPoint: KeyPoint): void {
        if (!this.tourId) {
            alert('Please save the tour before adding key points.');
            this.showKeyPointForm = false;
            return;
        }

        if (keyPoint.id) {
            this.tourService.updateKeyPoint(this.tourId, keyPoint.ordinalNo, keyPoint).subscribe({
                next: () => {
                    this.gaService.event('update_keypoint', 'authoring', keyPoint.name);
                    this.showKeyPointForm = false;
                    
                    if (keyPoint.suggestForPublicUse) {
                        alert('Key point saved and request submitted for admin approval!');
                    }
                    
                    setTimeout(() => {
                        this.reloadTourKeyPoints();
                    }, 500);
                },
                error: (err) => {
                    console.error('Error updating key point:', err);
                    alert('Error updating key point.');
                }
            });
        } else {
            const maxOrdinal = this.keyPoints.length > 0 
                ? Math.max(...this.keyPoints.map(kp => kp.ordinalNo)) 
                : 0;
            keyPoint.ordinalNo = maxOrdinal + 1;
            
            this.tourService.createKeyPoint(this.tourId, keyPoint).subscribe({
                next: (created) => {
                    this.gaService.event('create_keypoint', 'authoring', keyPoint.name);
                    this.showKeyPointForm = false;
                    
                    if (keyPoint.suggestForPublicUse) {
                        alert('Key point saved and request submitted for admin approval!');
                    }
                    
                    setTimeout(() => {
                        this.reloadTourKeyPoints();
                    }, 500);
                },
                error: (err) => {
                    console.error('Error creating key point:', err);
                    alert('Error creating key point.');
                }
            });
        }
    }

    onKeyPointFormCancelled(): void {
        this.showKeyPointForm = false;
        this.selectedKeyPoint = undefined;
        this.clickedLatitude = undefined;
        this.clickedLongitude = undefined;
        this.tempMarker = undefined;
        this.updateMapPoints();
    }

    editKeyPoint(keyPoint: KeyPoint): void {
        if (this.isArchived) {
            alert('Tour is archived and cannot be modified.');
            return;
        }
        
        this.selectedKeyPoint = keyPoint;
        this.clickedLatitude = undefined;
        this.clickedLongitude = undefined;
        this.showKeyPointForm = true;
    }

    deleteKeyPoint(keyPoint: KeyPoint): void {
        if (this.isArchived) {
            alert('Tour is archived and cannot be modified.');
            return;
        }

        if (!confirm(`Are you sure you want to delete the key point "${keyPoint.name}"?`)) {
            return;
        }

        if (!this.tourId) return;

        this.tourService.deleteKeyPoint(this.tourId, keyPoint.ordinalNo).subscribe({
            next: () => {
                this.gaService.event('delete_keypoint', 'authoring', keyPoint.name);
                this.reloadTourKeyPoints();
            },
            error: (err) => {
                console.error('Error deleting key point:', err);
                alert('Error deleting key point.');
            }
        });
    }

    onKeyPointsReordered(event: CdkDragDrop<KeyPoint[]>): void {
        if (this.isArchived) {
            return;
        }

        moveItemInArray(this.keyPoints, event.previousIndex, event.currentIndex);
        this.reindexKeyPoints();
        this.updateKeyPointsOrder();
        this.gaService.event('reorder_keypoints', 'authoring', `Tour ID: ${this.tourId}`);
    }

    private updateKeyPointsOrder(): void {
        if (!this.tourId) return;

        const updatePromises = this.keyPoints.map(kp => 
            this.tourService.updateKeyPoint(this.tourId!, kp.ordinalNo, kp).toPromise()
        );

        Promise.all(updatePromises)
            .then(() => {
                this.updateMapPoints();
                this.reloadTourKeyPoints();
            })
            .catch(err => {
                console.error('Error updating key points order:', err);
                alert('Error updating order. Page will reload.');
                this.reloadTourKeyPoints();
            });
    }

    private reindexKeyPoints(): void {
        this.keyPoints.forEach((kp, index) => {
            kp.ordinalNo = index + 1;
        });
    }

    private reloadTourKeyPoints(): void {
        if (!this.tourId) return;

        this.tourService.getTour(this.tourId).subscribe({
            next: (tour) => {
                if (tour.keyPoints && tour.keyPoints.length > 0) {
                    this.keyPoints = tour.keyPoints
                        .filter(kp => kp != null && kp.name && kp.latitude != null && kp.longitude != null)
                        .sort((a, b) => a.ordinalNo - b.ordinalNo);
                } else {
                    this.keyPoints = [];
                    this.routeLength = 0;
                }
                
                if (this.keyPoints.length < 2) {
                    this.routeLength = 0;
                    this.saveTourLength();
                }
                
                this.updateMapPoints();
            },
            error: (err) => {
                console.error('Error reloading key points:', err);
            }
        });
    }

    private parseTags(): string[] {
        const raw = this.tourForm.value.tags || '';
        if(!raw) return [];
        return raw.split(',').map((s: string) => s.trim()).filter((s:string) => s.length > 0);
    }

    private buildDurationsFromForm(): TourDuration[] {
        const durations: TourDuration[] = [];

        const walking = this.tourForm.value.walkingMinutes;
        const bicycle = this.tourForm.value.bicycleMinutes;
        const car = this.tourForm.value.carMinutes;

        if (walking != null && walking > 0) {
            durations.push({ transportType: TransportType.Walking, minutes: walking });
        }
        if (bicycle != null && bicycle > 0) {
            durations.push({ transportType: TransportType.Bicycle, minutes: bicycle });
        }
        if (car != null && car > 0) {
            durations.push({ transportType: TransportType.Car, minutes: car });
        }

        return durations;
    }

    save(): void {
        if (this.isArchived) {
            alert('Tour is archived and cannot be modified.');
            return;
        }

        if(!this.tourForm.valid){
            this.tourForm.markAllAsTouched();
            return;
        }

        const payload: Partial<Tour> = {
            name: this.tourForm.value.name || '',
            description: this.tourForm.value.description || '',
            difficulty: Number(this.tourForm.value.difficulty),
            tags: this.parseTags(),
            price: Number(this.tourForm.value.price),
            requiredEquipmentIds: this.selectedEquipmentIds,
            lengthKm: this.routeLength > 0 ? this.routeLength / 1000 : undefined,
            durations: this.buildDurationsFromForm(),
            environmentType: this.tourForm.value.environmentType || undefined,
            adventureLevel: this.tourForm.value.adventureLevel || undefined,
            suitableFor: this.selectedSuitableFor.length > 0 ? this.selectedSuitableFor : undefined,
            foodTypes: this.selectedFoodTypes.length > 0 ? this.selectedFoodTypes : undefined,
            activityTypes: this.selectedActivityTypes.length > 0 ? this.selectedActivityTypes : undefined
        };
      
        if (this.editMode && this.tourId){
            this.tourService.updateTour(this.tourId, payload).pipe(
                switchMap(() => {
                    if (this.equipment.length === 0) {
                        return of(void 0);
                    }
                    return this.tourService.updateEquipmentForTour(this.tourId!, this.selectedEquipmentIds);
                })
            ).subscribe({
                next: () => {
                    this.gaService.event('update_tour', 'authoring', payload.name);
                    alert('Successfully updated.');
                    this.router.navigate(['/author/tours']);
                },
                error: (err) => {
                    console.error('Update failed.', err);
                    const msg = err?.error?.message || 'Update failed.';
                    alert(msg);
                }
            });
        } else {
            this.tourService.createTour(payload).subscribe({
                next: (created) => {
                    console.log('Created tour response:', created);
                    console.log('Created tour ID:', created.id);
                    
                    if (!created || !created.id || created.id <= 0) {
                        console.error('Invalid tour ID received from backend:', created);
                        alert('Failed to create tour: Invalid ID received from server.');
                        return;
                    }
                    
                    this.gaService.event('create_tour', 'authoring', payload.name);
                    
                    this.tourId = created.id;
                    this.editMode = true;
                    this.currentTour = created;
                    
                    this.loadEquipmentForTour(this.tourId);
                    
                    alert('Tour created. You can now add key points.');
                    
                    this.router.navigate(['/author/tours', created.id, 'edit'], { replaceUrl: true });
                },
                error: (err) => {
                    console.error('Create failed:', err);
                    alert('Create failed.');
                }
            });
        }
    }
      
    private loadAllEquipmentForCreate(): void {
        this.equipmentLoading = true;
        this.tourService.getAllEquipmentForAuthor().subscribe({
            next: (items) => {
                this.equipment = items || [];
                this.selectedEquipmentIds = [];
                this.equipmentLoading = false;
            },
            error: (err) => {
                console.error('Error loading equipment:', err);
                this.equipmentLoading = false;
            }
        });
    }

    cancel(): void{
        this.router.navigate(['/author/tours']);
    }
resolveImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return this.apiRoot + url;
}

isTourCover(imgUrl: string | null | undefined): boolean {
  const cover = this.currentTour?.coverImageUrl;
  if (!imgUrl || !cover) return false;

  return this.resolveImageUrl(imgUrl) === this.resolveImageUrl(cover);
}

onKeyPointFilesSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (!input.files || input.files.length === 0) {
    this.selectedKeyPointFiles = [];
    return;
  }
  this.selectedKeyPointFiles = Array.from(input.files);
}

uploadImagesForSelectedKeyPoint(): void {
  if (!this.tourId || !this.selectedKeyPoint) return;
  if (this.selectedKeyPointFiles.length === 0) return;

  this.keyPointImagesUploading = true;

  this.tourService.uploadKeyPointImages(this.tourId, this.selectedKeyPoint.ordinalNo, this.selectedKeyPointFiles).subscribe({
    next: () => {
      this.selectedKeyPointFiles = [];
      this.keyPointImagesUploading = false;

      this.reloadTourKeyPoints();

      setTimeout(() => {
        const kp = this.keyPoints.find(x => x.ordinalNo === this.selectedKeyPoint?.ordinalNo);
        if (kp) this.selectedKeyPoint = kp;
      }, 300);
    },
    error: () => {
      this.keyPointImagesUploading = false;
      alert('Upload failed.');
    }
  });
}

setTourCoverFromKeyPointImage(url: string): void {
  if (!this.tourId || !this.selectedKeyPoint) return;

  this.settingTourCover = true;

  this.tourService.setTourCoverImage(this.tourId, url).subscribe({
    next: () => {
      this.settingTourCover = false;

      this.tourService.getTour(this.tourId!).subscribe(t => {
        this.currentTour = t;
      });

      this.reloadTourKeyPoints();

      setTimeout(() => {
        const kp = this.keyPoints.find(x => x.ordinalNo === this.selectedKeyPoint?.ordinalNo);
        if (kp) this.selectedKeyPoint = kp;
      }, 300);
    },
    error: () => {
      this.settingTourCover = false;
      alert('Setting cover failed.');
    }
  });
}
get selectedKeyPointIdForUpload(): number | null {
  return this.selectedKeyPoint?.id ?? null;
}


    getStatusLabel(status: string | undefined): string {
        if (!status) return '';
        
        switch (status.toLowerCase()) {
            case 'pending':
                return 'Awaiting Approval';
            case 'approved':
                return 'Approved';
            case 'rejected':
                return 'Rejected';
            default:
                return status;
        }
    }

removeKeyPointImage(img: { id?: number; url: string }) {
  if (!this.tourId || !this.selectedKeyPoint) return;

  if (!img.id) {
    alert('Image id is missing.');
    return;
  }

  const ok = confirm('Are you sure that you want to delete image?');
  if (!ok) return;

  this.tourService
    .deleteKeyPointImage(this.tourId, this.selectedKeyPoint.ordinalNo, img.id)
    .subscribe({
      next: () => {
        this.reloadTourKeyPoints();

        setTimeout(() => {
          const kp = this.keyPoints.find(x => x.ordinalNo === this.selectedKeyPoint?.ordinalNo);
          if (kp) this.selectedKeyPoint = kp;
        }, 200);
      },
      error: (err) => {
        console.error('Delete image failed', err);
        alert(err?.error?.message || 'Delete image failed.');
      }
    });

}
    clearDuration(controlName: 'walkingMinutes' | 'bicycleMinutes' | 'carMinutes'): void {
    this.tourForm.get(controlName)?.setValue(null);
    this.tourForm.get(controlName)?.markAsDirty();
    }
}

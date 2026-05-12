import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ElementRef
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { EncounterService } from '../encounter.service';
import { Encounter } from '../model/encounter.model';
import { MapComponent } from 'src/app/shared/map/map.component';
import { environment } from 'src/env/environment';

@Component({
  selector: 'xp-encounter-form',
  templateUrl: './encounter-form.component.html',
  styleUrls: ['./encounter-form.component.css']
})
export class EncounterFormComponent implements OnChanges {

  @Output() encounterUpdated = new EventEmitter<null>();
  @Input() encounter: Encounter | null = null;
  @Input() shouldEdit: boolean = false;

  @ViewChild(MapComponent) mapComponent!: MapComponent;
  @ViewChild('imageMap') imageMap!: MapComponent;
  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  isDragging = false;

  points: any[] = [];
  imagePoints: any[] = [];
  selectedImageFile: File | null = null;
  imagePreviewUrl: string | null = null;
  imageError: string | null = null;

  encounterForm = new FormGroup({
    name: new FormControl('', [Validators.required]),
    description: new FormControl('', [Validators.required]),
    xp: new FormControl(0, [Validators.required, Validators.min(1)]),
    type: new FormControl('Social', [Validators.required]),
    latitude: new FormControl(0, [Validators.required]),
    longitude: new FormControl(0, [Validators.required]),

    requiredPeople: new FormControl(0),
    range: new FormControl(0),

    imageUrl: new FormControl(''),
    imageLatitude: new FormControl(0),
    imageLongitude: new FormControl(0),
    distanceTreshold: new FormControl(5),
  }, {
    validators: [this.nonWhitespaceValidator]
  });

  constructor(
    private service: EncounterService,
    private el: ElementRef
  ) {
    this.encounterForm.get('type')?.valueChanges.subscribe((t) => {
      this.applyTypeValidators((t ?? 'Social') as string);
    });
    this.applyTypeValidators(this.encounterForm.get('type')?.value ?? 'Social');
  }

  /* ================= UI HELPERS ================= */

  scrollIntoView(): void {
    this.el.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  get displayedImageUrl(): string | null {
    if (this.imagePreviewUrl) return this.imagePreviewUrl;
    const url = this.encounterForm.get('imageUrl')?.value;
    return (typeof url === 'string' && url.trim().length > 0) ? url : null;
  }

  /* ================= LIFECYCLE ================= */

  ngOnChanges(changes: SimpleChanges): void {
    this.encounterForm.reset();
    this.points = [];
    this.imagePoints = [];
    this.selectedImageFile = null;
    this.imagePreviewUrl = null;
    this.isDragging = false;
    this.imageError = null;

    this.encounterForm.patchValue({
      xp: 0,
      type: 'Social',
      latitude: 0,
      longitude: 0,
      distanceTreshold: 5,
      imageUrl: '',
      imageLatitude: 0,
      imageLongitude: 0,
      requiredPeople: 0,
      range: 0
    });

    if (this.shouldEdit && this.encounter) {
      const rawImageUrl = (this.encounter as any).ImageUrl ?? (this.encounter as any).imageUrl ?? '';
      const ilat = (this.encounter as any).ImageLatitude ?? (this.encounter as any).imageLatitude ?? null;
      const ilng = (this.encounter as any).ImageLongitude ?? (this.encounter as any).imageLongitude ?? null;
      const dist = (this.encounter as any).DistanceTreshold ?? (this.encounter as any).distanceTreshold ?? 5;

      const reqPeople = (this.encounter as any).RequiredPeople ?? (this.encounter as any).requiredPeople ?? 0;
      const socRange = (this.encounter as any).Range ?? (this.encounter as any).range ?? 0;

      this.encounterForm.patchValue({
        name: this.encounter.name,
        description: this.encounter.description,
        type: this.encounter.type,
        latitude: this.encounter.latitude,
        longitude: this.encounter.longitude,
        xp: this.encounter.XP,

        imageUrl: this.toAbsoluteImageUrl(rawImageUrl),
        imageLatitude: ilat ?? 0,
        imageLongitude: ilng ?? 0,
        distanceTreshold: dist,

        requiredPeople: reqPeople,
        range: socRange
      });

      if (this.encounter.latitude != null && this.encounter.longitude != null) {
        this.points = [{ lat: this.encounter.latitude, lng: this.encounter.longitude }];
      }

      if (ilat != null && ilng != null) {
        this.imagePoints = [{ lat: ilat, lng: ilng }];
      }
    }

    this.applyTypeValidators(this.encounterForm.get('type')?.value ?? 'Social');
  }

  /* ================= VALIDATION ================= */

  private applyTypeValidators(type: string): void {
    const imageUrl = this.encounterForm.get('imageUrl');
    const imageLatitude = this.encounterForm.get('imageLatitude');
    const imageLongitude = this.encounterForm.get('imageLongitude');
    const distanceTreshold = this.encounterForm.get('distanceTreshold');
    const requiredPeople = this.encounterForm.get('requiredPeople');
    const range = this.encounterForm.get('range');

    imageUrl?.clearValidators();
    imageLatitude?.clearValidators();
    imageLongitude?.clearValidators();
    distanceTreshold?.clearValidators();
    requiredPeople?.clearValidators();
    range?.clearValidators();

    if (type === 'Location') {
      imageLatitude?.setValidators([Validators.required]);
      imageLongitude?.setValidators([Validators.required]);
      distanceTreshold?.setValidators([Validators.required, Validators.min(5)]);
      this.encounterForm.patchValue({ requiredPeople: 0, range: 0 });
    } else if (type === 'Social') {
      requiredPeople?.setValidators([Validators.required, Validators.min(1)]);
      range?.setValidators([Validators.required, Validators.min(1)]);
      this.encounterForm.patchValue({
        imageLatitude: 0,
        imageLongitude: 0,
        distanceTreshold: 5,
        imageUrl: ''
      });
      this.selectedImageFile = null;
      this.imagePreviewUrl = null;
      this.imagePoints = [];
      if (this.imageMap) this.imageMap.resetMarkers();
    } else {
      this.encounterForm.patchValue({
        requiredPeople: 0,
        range: 0,
        imageLatitude: 0,
        imageLongitude: 0,
        distanceTreshold: 5,
        imageUrl: ''
      });
    }

    imageUrl?.updateValueAndValidity({ emitEvent: false });
    imageLatitude?.updateValueAndValidity({ emitEvent: false });
    imageLongitude?.updateValueAndValidity({ emitEvent: false });
    distanceTreshold?.updateValueAndValidity({ emitEvent: false });
    requiredPeople?.updateValueAndValidity({ emitEvent: false });
    range?.updateValueAndValidity({ emitEvent: false });
  }

  /* ================= MAP ================= */

  onMapClick(event: any): void {
    this.mapComponent?.resetMarkers();
    const lat = event.lat;
    const lon = event.lng ?? event.lon;
    this.points = [{ lat, lng: lon }];
    this.encounterForm.patchValue({ latitude: lat, longitude: lon });
  }

  onImageMapClick(event: any): void {
    this.imageMap?.resetMarkers();
    const lat = event.lat;
    const lon = event.lng ?? event.lon;
    this.imagePoints = [{ lat, lng: lon }];
    this.encounterForm.patchValue({ imageLatitude: lat, imageLongitude: lon });
  }

  /* ================= SUBMIT ================= */

  submit(): void {
    const type = this.encounterForm.value.type || 'Social';

    const encounter: any = {
      id: 0,
      name: this.encounterForm.value.name || '',
      description: this.encounterForm.value.description || '',
      XP: this.encounterForm.value.xp || 0,
      type,
      latitude: this.encounterForm.value.latitude || 0,
      longitude: this.encounterForm.value.longitude || 0,
      state: 'Draft'
    };

    if (type === 'Social') {
      encounter.RequiredPeople = this.encounterForm.value.requiredPeople || 0;
      encounter.Range = this.encounterForm.value.range || 0;
    }

    if (type === 'Location') {
      if (!this.selectedImageFile && !this.shouldEdit) return;

      const finishSave = (imagePath: string) => {
        encounter.ImageUrl = imagePath;
        encounter.ImageLatitude = this.encounterForm.value.imageLatitude || 0;
        encounter.ImageLongitude = this.encounterForm.value.imageLongitude || 0;
        encounter.DistanceTreshold = this.encounterForm.value.distanceTreshold || 5;
        this.sendRequest(encounter);
      };

      if (this.selectedImageFile) {
        this.service.uploadEncounterImage(this.selectedImageFile).subscribe({
          next: finishSave,
          error: err => console.error(err)
        });
      } else {
        const existing = (this.encounter as any)?.ImageUrl ?? '';
        finishSave(existing);
      }
      return;
    }

    this.sendRequest(encounter);
  }

  private sendRequest(encounter: any): void {
    if (this.shouldEdit && this.encounter) {
      encounter.id = this.encounter.id;
      this.service.updateEncounter(encounter).subscribe(() => {
        this.encounterUpdated.emit();
        this.resetForm();
      });
    } else {
      this.service.createEncounter(encounter).subscribe(() => {
        this.encounterUpdated.emit();
        this.resetForm();
      });
    }
  }

  private resetForm(): void {
    this.encounterForm.reset();
    this.points = [];
    this.mapComponent?.resetMarkers();
  }

  /* ================= IMAGE ================= */

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.imageError = null;
      this.setSelectedFile(input.files[0]);
    }
    input.value = '';
  }

  hasImageForLocation(): boolean {
    if (this.selectedImageFile) return true;
    const existing = (this.encounter as any)?.ImageUrl ?? '';
    return typeof existing === 'string' && existing.trim().length > 0;
  }

  private setSelectedFile(file: File): void {
    this.imageError = null;

    if (!file.type.startsWith('image/')) {
      this.imageError = 'Please select an image file.';
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      this.imageError = 'Image is too large! Please select an image smaller than 10MB.';
      return;
    }

    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);

    this.selectedImageFile = file;
    this.imagePreviewUrl = URL.createObjectURL(file);
  }

  triggerFilePicker(): void {
    this.fileInput?.nativeElement.click();
  }

  onDragOver(e: DragEvent): void { e.preventDefault(); this.isDragging = true; }
  onDragLeave(e: DragEvent): void { e.preventDefault(); this.isDragging = false; }
  onDrop(e: DragEvent): void {
    e.preventDefault();
    this.isDragging = false;
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      this.imageError = null;
      this.setSelectedFile(file);
    }
  }

  clearImage(): void {
    if (this.imagePreviewUrl) URL.revokeObjectURL(this.imagePreviewUrl);
    this.imagePreviewUrl = null;
    this.selectedImageFile = null;
    this.imageError = null;
    this.encounterForm.patchValue({ imageUrl: '' });
  }

  /* ================= HELPERS ================= */

  private toAbsoluteImageUrl(pathOrUrl: string): string {
    if (!pathOrUrl) return '';
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const apiHost = environment.apiHost.replace(/\/api\/$/, '');
    return pathOrUrl.startsWith('/')
      ? `${apiHost}${pathOrUrl}`
      : `${apiHost}/${pathOrUrl}`;
  }

  private nonWhitespaceValidator(form: AbstractControl): ValidationErrors | null {
    const errors: ValidationErrors = {};
    if (form.get('name')?.value?.trim().length === 0) errors['nameWhitespace'] = true;
    if (form.get('description')?.value?.trim().length === 0) errors['descriptionWhitespace'] = true;
    return Object.keys(errors).length ? errors : null;
  }
}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormArray, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ClubService, Club } from '../../services/club.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { environment } from 'src/env/environment';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-club-form',
  templateUrl: './club-form.component.html',
  styleUrls: ['./club-form.component.css']
})
export class ClubFormComponent implements OnInit {
  clubForm: FormGroup;
  isEditMode = false;
  clubId?: number;
  originalClub?: Club;
  duplicateImageError: string | null = null;
  isDragging = false;
  uploading = false;


  constructor(
    private fb: FormBuilder,
    private clubService: ClubService,
    private authService: AuthService,
    public router: Router,
    private route: ActivatedRoute,
    private gaService: GoogleAnalyticsService
  ) {
    this.clubForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      imageUrls: this.fb.array([])

    });
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.clubId = +idParam;
      this.clubService.getById(this.clubId)
        .subscribe({
          next: (club: Club) => {
            this.originalClub = club;
            this.setImageControls(club.imageUrls);
            this.clubForm.patchValue({
              name: club.name,
              description: club.description,
              imageUrls: club.imageUrls
            });
          },
          error: err => {
            console.error('Error loading club', err);
          }
        });
    }
  }

  get imageUrls(): FormArray {
    return this.clubForm.get('imageUrls') as FormArray;
  }

  addImageField() {
  this.imageUrls.push(new FormControl('', Validators.required));
}


 removeImageField(index: number) {
  this.imageUrls.removeAt(index);

  if (this.imageUrls.length === 0) {
    this.clubForm.markAsDirty();
  }
}


  private setImageControls(urls: string[]): void {
    const arr = this.imageUrls;
    while (arr.length !== 0) {
      arr.removeAt(0);
    }
    urls.forEach(u => {
      arr.push(this.fb.control(u, Validators.required));
    });
  }


onSubmit(): void {
  
  if (this.clubForm.invalid || this.imageUrls.length === 0) {
    this.clubForm.markAllAsTouched();
    return;
  }

 
  const urls = this.imageUrls.controls
    .map(c => (c.value || '').trim())
    .filter(v => v !== '');

  const hasDuplicates = new Set(urls).size !== urls.length;

  if (hasDuplicates) {
    this.duplicateImageError = 'The same picture cannot be added more times.';
    this.imageUrls.setErrors({ duplicateUrls: true });
    return;
  } else {
    this.duplicateImageError = null;
    if (this.imageUrls.hasError('duplicateUrls')) {
      this.imageUrls.setErrors(null);
    }
  }
  

  const formValue = this.clubForm.value;

  if (this.isEditMode && this.clubId != null) {
    this.clubService.update(this.clubId, formValue)
      .subscribe({
        next: () => {
             this.gaService.event('update_club', 'community', formValue.name);
             this.router.navigate(['/stakeholders', 'clubs']);
          },
        error: err => {
          console.error('Error updating club', err);
        }
      });
  } else {
    this.clubService.create(formValue)
      .subscribe({
        next: () => {
             this.gaService.event('create_club', 'community', formValue.name);
             this.router.navigate(['/stakeholders', 'clubs']);
          },
        error: err => {
          console.error('Error creating club', err);
        }
      });
  }
}


  onCancel(): void {
    this.router.navigate(['/stakeholders','clubs']);
  }

  private addImageUrl(url: string) {
  const normalized = (url || '').trim();
  if (!normalized) return;

  const existing = this.imageUrls.controls
    .map(c => (c.value || '').trim())
    .filter(v => v !== '');

  if (existing.includes(normalized)) {
    this.duplicateImageError = 'The same picture cannot be added more times.';
    return;
  }

  this.duplicateImageError = null;
  this.imageUrls.push(this.fb.control(normalized, Validators.required));
}

private uploadFile(file: File) {
  if (!file) return;

  this.uploading = true;
  this.clubService.uploadImage(file).subscribe({
    next: (url: string) => {
      this.addImageUrl(url); // "/clubs-images/..."
    },
    error: (err) => {
      console.error('Upload failed', err);
    },
    complete: () => {
      this.uploading = false;
      this.isDragging = false;
    }
  });
}

onImageSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  this.uploadFile(file);

  // reset da može isti fajl opet ako treba
  input.value = '';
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
  if (file) this.uploadFile(file);
}
triggerFilePicker(fileInput: HTMLInputElement) {
  fileInput.click();
}

removeImage(index: number) {
  this.imageUrls.removeAt(index);
  if (this.imageUrls.length === 0) this.clubForm.markAsDirty();
}

resolveImg(url: string): string {
  if (!url) return '';
  const u = url.trim();

  // već apsolutno ili data url
  if (u.startsWith('http://') || u.startsWith('https://') || u.startsWith('data:')) return u;

  // bitno: apiHost često ima /api -> statika nije pod /api
  const host = (environment.apiHost || '')
    .replace(/\/$/, '')          // skini trailing slash
    .replace(/\/api$/i, '')      // skini /api
    .replace(/\/api$/i, '');     // (dupli safety)

  return `${host}${u.startsWith('/') ? '' : '/'}${u}`;
}


}

import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserProfileService } from '../user-profile.service';
import { PersonProfile } from '../model/user-profile.model';
import { EncounterService } from '../../administration/encounter.service';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { take } from 'rxjs/operators';
@Component({
  selector: 'xp-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent implements OnInit {
  user?: User;
  isTourist = false;
  isLoading = true;
  imagePreview: string | null = null;
  isDragging: boolean = false;
  level = 1;
totalXp = 0;
frameTier = 0;

readonly LEVEL_STEP = 5;

showFrame = true;

  profileForm = new FormGroup({
    name: new FormControl('', Validators.required),
    surname: new FormControl('', Validators.required),
    profileImageUrl: new FormControl(''),
    biography: new FormControl(''),
    motto: new FormControl('')
  });

  constructor(
    private service: UserProfileService,
    private encounterService: EncounterService,
    private authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

ngOnInit(): void {
  this.loadProfile();

  this.authService.user$.pipe(take(1)).subscribe(u => {
    this.user = u;
    this.isTourist = this.user?.role === 'tourist';
    if (!this.isTourist) return;

    const saved = localStorage.getItem('showProfileFrame');
    this.showFrame = saved ? saved === 'true' : true;

    this.encounterService.getMyProgress().subscribe(p => {
      this.level = p.level ?? 1;
      this.totalXp = p.totalXp ?? 0;
      this.updateFrameFromLevel(this.level);
    });
  });
}

  loadProfile(): void {
    this.service.getProfile().subscribe({
      next: (data) => {
        this.profileForm.patchValue({
          name: data.name,
          surname: data.surname,
          profileImageUrl: data.profileImageUrl || '',
          biography: data.biography || '',
          motto: data.motto || ''
        });
        if (data.profileImageUrl) {
          this.imagePreview = data.profileImageUrl;
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error while loading profile:', err);
        alert('Error while loading profile');
        this.isLoading = false;
      }
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      alert('Name and surname are mandatory fields!');
      return;
    }

    const formValue = this.profileForm.value;
    const updated: PersonProfile = {
      name: formValue.name!,
      surname: formValue.surname!,
      profileImageUrl: formValue.profileImageUrl || undefined,
      biography: formValue.biography || undefined,
      motto: formValue.motto || undefined
    };

    this.service.updateProfile(updated).subscribe({
      next: () => {
        this.gaService.event('update_profile', 'profile', 'User updated profile info');
        alert('Profile saved successfully!');
      },
      error: (err) => {
        console.error('Error while updating profile:', err);
        alert('Error while updating profile');
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.processFile(input.files[0]);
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

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  private processFile(file: File): void {
    if (!file.type.startsWith('image/')) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image is too large! Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result as string;
      this.profileForm.get('profileImageUrl')?.setValue(base64);
      this.imagePreview = base64;
      this.gaService.event('upload_profile_image', 'profile', 'User uploaded profile image');
    };

    reader.readAsDataURL(file);
  }

  removeImage(): void {
    this.profileForm.get('profileImageUrl')?.setValue('');
    this.imagePreview = null;
  }

private updateFrameFromLevel(level: number): void {
  this.frameTier = Math.floor(level / this.LEVEL_STEP); // 0,1,2...
}


toggleFrame(event: Event): void {
  this.showFrame = (event.target as HTMLInputElement).checked;
  console.log('showFrame:', this.showFrame);
  localStorage.setItem('showProfileFrame', String(this.showFrame));
}


}
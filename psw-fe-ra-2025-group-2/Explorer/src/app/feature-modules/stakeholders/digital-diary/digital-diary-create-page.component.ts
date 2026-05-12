import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DigitalDiaryService } from '../services/digital-diary.service';
import { DigitalDiary } from '../model/digital-diary.model';

@Component({
  selector: 'app-digital-diary-create-page',
  templateUrl: './digital-diary-create-page.component.html',
  styleUrls: ['./digital-diary-create-page.component.css']
})
export class DigitalDiaryCreatePageComponent {
  isSaving = false;
  error: string | null = null;

  constructor(
    private diaryService: DigitalDiaryService,
    private router: Router
  ) {}

  onDiarySaved(diary: DigitalDiary) {
    this.isSaving = true;
    this.error = null;
    // Validacija 

    if (!diary.name || diary.name.trim() === '') {
      this.isSaving = false;
      this.error = 'Name field is required.';
      return;
    } 
    if (!diary.city || diary.city.trim() === '') {
      this.isSaving = false;
      this.error = 'City field is required.';
      return;
    }

        if (!diary.country || diary.country.trim() === '') {
      this.isSaving = false;
      this.error = 'Country field is required.';
      return;
    }

    this.diaryService.create(diary).subscribe({
      next: () => {
        this.isSaving = false;
        this.router.navigate(['/tourist', 'diaries']);
      },
      error: (err: any) => {
        this.isSaving = false;
        // Prikaz detaljne poruke iz backend-a ako postoji
        if (err && err.error && err.error.message) {
          this.error = err.error.message;
        } else if (err && err.message) {
          this.error = err.message;
        } else {
          this.error = 'Error saving diary.';
        }
        console.error('Error saving diary', err);
      }
    });
  }
}
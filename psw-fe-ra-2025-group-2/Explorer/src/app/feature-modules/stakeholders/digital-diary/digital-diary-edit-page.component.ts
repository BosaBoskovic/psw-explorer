import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DigitalDiaryService } from '../services/digital-diary.service';
import { DigitalDiary } from '../model/digital-diary.model';

@Component({
  selector: 'app-digital-diary-edit-page',
  templateUrl: './digital-diary-edit-page.component.html',
  styleUrls: ['./digital-diary-edit-page.component.css']
})
export class DigitalDiaryEditPageComponent implements OnInit {
  diary: any = null;
  isLoading = true;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private diaryService: DigitalDiaryService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.diaryService.getById(id).subscribe({
      next: (data) => {
        // Formatiraj datum za input[type=date] u yyyy-MM-dd
        let formattedDate = '';
        if (data.createdDate) {
          const d = new Date(data.createdDate);
          const year = d.getFullYear();
          const month = String(d.getMonth() + 1).padStart(2, '0');
          const day = String(d.getDate()).padStart(2, '0');
          formattedDate = `${year}-${month}-${day}`;
        }
        let statusValue = String(data.status);
        if (!["draft", "published", "archived"].includes(statusValue)) {
          statusValue = data.status;
        }
        this.diary = {
          ...data,
          createdDate: formattedDate,
          status: statusValue
        };
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Greška';
        this.isLoading = false;
      }
    });
  }

  onDiarySaved(diary: DigitalDiary) {
    // Fallback: koristi id iz diary ili iz route parametara
    let id = diary.id;
    if (!id || id < 0) {
      id = Number(this.route.snapshot.paramMap.get('id'));
    }
    if (!id) {
      this.error = 'Diary ID is not valid.';
      return;
    }
    // Prepare data for update
    let parsedDate: Date = new Date();
    if (diary.createdDate) {
      if (typeof diary.createdDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(diary.createdDate)) {
        parsedDate = new Date(diary.createdDate + 'T00:00:00');
      } else if (diary.createdDate instanceof Date) {
        parsedDate = diary.createdDate;
      }
    }
    const updateData = {
      name: diary.name,
      createdDate: parsedDate,
      status: diary.status,
      city: diary.city,
      country: diary.country
    };
    this.diaryService.update(id, updateData).subscribe({
      next: () => {
        this.router.navigate(['/tourist/diaries']);
      },
      error: (err) => {
        this.error = err?.error?.message || 'You can only edit your own diaries.';
      }
    });
  }
}
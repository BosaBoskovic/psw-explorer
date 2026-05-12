import { Component, OnInit } from '@angular/core';
import { DigitalDiaryService } from '../services/digital-diary.service';
import { DigitalDiary } from '../model/digital-diary.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-digital-diary-list',
  templateUrl: './digital-diary-list.component.html',
  styleUrls: ['./digital-diary-list.component.css']
})
export class DigitalDiaryListComponent implements OnInit {
  diaries: DigitalDiary[] = [];
  isLoading = false;
  error: string | null = null;
  currentUser: User | null = null;

  constructor(
    private diaryService: DigitalDiaryService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.currentUser = user;
    });
    this.loadDiaries();
  }

 loadDiaries(): void {
  this.isLoading = true;
  this.error = null;
  this.diaryService.getAll().subscribe({
    next: (data: any[]) => {
      this.diaries = data
        .map((diary: any) => {
          const dateSrc = diary.createdDate || diary.createdAt || diary.date || diary.creationDate;
          const parsedDate = dateSrc ? new Date(dateSrc) : new Date();

          return {
            ...diary,
            createdDate: parsedDate,
            city: diary.city || '',
            country: diary.country || ''
          } as any;
        })
        .filter((diary: any) => {
          const ownerId = diary.ownerId ?? diary.userId ?? diary.userID ?? diary.createdById ?? diary.authorId ?? diary.user?.id ?? diary.owner?.id;
          const isOwner = !!this.currentUser && ownerId === this.currentUser.id;

          const status = (diary.status || diary.Status || diary.state || '').toString().toLowerCase();
          const isPublished = status === 'published';

          return isOwner || isPublished;
        }) as any;

      this.isLoading = false;
    },
    error: (err: any) => {
      console.error('Error loading diaries', err);
      this.error = 'Error while loading.';
      this.isLoading = false;
    }
  });
}

  canEdit(diary: DigitalDiary): boolean {
    const userId = this.currentUser?.id;
    if (!userId) return false;
    const d: any = diary as any;
    const ownerId = d.ownerId ?? d.userId ?? d.userID ?? d.createdById ?? d.authorId ?? d.user?.id ?? d.owner?.id;
    return ownerId === userId;
  }

  deleteDiary(id: number): void {
    if (!confirm('Are you sure you want to delete this diary?')) {
      return;
    }

    this.diaryService.delete(id).subscribe({
      next: () => {
        this.loadDiaries();
        alert('Successfully deleted.');
      },
      error: (err: any) => {
        alert('You can only delete your own diaries.');
        console.error('Delete failed', err);
        this.error = 'Delete failed.';
      }
    });
  }

  editDiary(diary: DigitalDiary): void {
    this.router.navigate(['/tourist', 'diaries', diary.id, 'edit']);
  }

  viewDiary(diary: DigitalDiary): void {
    this.router.navigate(['/tourist', 'diaries', diary.id]);
  }

  addDiary(): void {
    this.router.navigate(['/tourist', 'diaries', 'new']);
  }
}
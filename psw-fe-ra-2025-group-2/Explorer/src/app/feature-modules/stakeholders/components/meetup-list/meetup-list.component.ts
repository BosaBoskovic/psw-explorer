import { Component, OnInit } from '@angular/core';
import { MeetupService } from '../../services/meetup.service';
import { MeetupDto } from '../../models/meetup.model';
import { Observable, BehaviorSubject } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';  
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Router } from '@angular/router';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-meetup-list',
  templateUrl: './meetup-list.component.html',
  styleUrls: ['./meetup-list.component.css']
})
export class MeetupListComponent implements OnInit {
  meetups$: Observable<MeetupDto[]>;
  loading = false;
  error: string | null = null;
  currentUser: User | null = null;
  // form handling
  showForm = false;
  formSubmitting = false;
  formMeetup: MeetupDto | null = null; // passed to child

  // search & pagination (client-side)
  allMeetups: MeetupDto[] = [];
  filteredMeetups: MeetupDto[] = [];
  page = 1;
  pageSize = 5;
  totalPages = 1;
  searchTerm = '';

  // markdown preview toggle
  //showMarkdown = false;

  popupOpen = false;
  popupDescription = '';

  constructor(
    private meetupService: MeetupService, 
    private authService: AuthService,
    private router: Router, 
    private snack: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) {
    this.meetups$ = this.meetupService.getAll();
  }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
    this.currentUser = user;
    }); 
    this.load();
  }

  private applyPaging() {
    const start = (this.page - 1) * this.pageSize;
    const slice = this.filteredMeetups.slice(start, start + this.pageSize);
    // expose as observable via BehaviorSubject if needed; here we just set meetups$ to an observable of slice
    this.meetups$ = new BehaviorSubject<MeetupDto[]>(slice).asObservable();
    this.totalPages = Math.max(1, Math.ceil(this.filteredMeetups.length / this.pageSize));
  }

  private applyFilter() {
    const q = (this.searchTerm || '').trim().toLowerCase();
    if (!q) {
      this.filteredMeetups = [...this.allMeetups];
    } else {
      this.filteredMeetups = this.allMeetups.filter(m =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q) ||
        String(m.creatorId || '').includes(q)
      );
    }
    this.page = 1;
    this.applyPaging();
  }

  load(): void {
    this.loading = true;
    this.error = null;
    this.meetupService.getAll().subscribe({
      next: (data) => {
        this.allMeetups = data;
        this.applyFilter();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message ?? err?.message ?? 'Error loading meetups';
      }
    });
  }

  openDescription(desc: string) {
    this.popupDescription = desc;
    this.popupOpen = true;
  }
  
  closeDescription() {
    this.popupOpen = false;
    this.popupDescription = '';
  }  

  openCreate() {
    this.formMeetup = null;
    this.showForm = true;
    this.formSubmitting = false;
  }
  canEditOrDelete(meetup: MeetupDto): boolean {
    if (!this.currentUser) return false;
    return meetup.creatorId === this.currentUser.id;
  }
  openEdit(meetup: MeetupDto) {
    this.formMeetup = { ...meetup };
    this.showForm = true;
    this.formSubmitting = false;
  }

  onFormCancel() {
    this.showForm = false;
    this.formMeetup = null;
  }

  onFormSave(dto: MeetupDto) {
    this.formSubmitting = true;
    if (dto.id) {
      this.meetupService.update(dto.id, dto).subscribe({
        next: (res) => {
          this.gaService.event('update_meetup', 'community', dto.name);
          this.snack.open('Meetup successfully updated', 'OK', { duration: 3000 });
          this.showForm = false;
          this.formSubmitting = false;
          this.formMeetup = null;
          this.load();
        },
        error: (err) => {
          this.formSubmitting = false;
          this.error = err?.error?.message ?? err?.message ?? 'Error updating meetup';
        }
      });
    } else {
      this.meetupService.create(dto).subscribe({
        next: (res) => {
          this.gaService.event('create_meetup', 'community', dto.name);
          this.snack.open('Meetup successfully created', 'OK', { duration: 3000 });
          this.showForm = false;
          this.formSubmitting = false;
          this.formMeetup = null;
          this.load();
        },
        error: (err) => {
          this.formSubmitting = false;
          this.error = err?.error?.message ?? err?.message ?? 'Error creating meetup';
        }
      });
    }
  }

  deleteMeetup(id: number | undefined): void {
    if (!id) return;
    if (!confirm('Are you sure you want to delete this meetup?')) return;
    this.meetupService.delete(id).subscribe({
      next: () => {
        this.gaService.event('delete_meetup', 'community', `ID: ${id}`);
        this.snack.open('Meetup successfully deleted', 'OK', { duration: 3000 });
        this.load();
      },
      error: (err) => {
        this.error = err?.error?.message ?? err?.message ?? 'Error deleting meetup';
      }
    });
  }

  // pagination controls
  goToPage(p: number) {
    if (p < 1 || p > this.totalPages) return;
    this.page = p;
    this.applyPaging();
  }
  nextPage() { this.goToPage(this.page + 1); }
  prevPage() { this.goToPage(this.page - 1); }

  onSearchChange(v: string) {
    this.searchTerm = v;
    this.applyFilter();
  }

  /*toggleMarkdownPreview() {
    this.showMarkdown = !this.showMarkdown;
  }*/
}
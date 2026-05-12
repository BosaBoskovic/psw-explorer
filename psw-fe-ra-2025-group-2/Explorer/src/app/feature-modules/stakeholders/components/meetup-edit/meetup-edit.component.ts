import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MeetupService } from '../../services/meetup.service';
import { MeetupDto } from '../../models/meetup.model';
import { MatSnackBar } from '@angular/material/snack-bar';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-meetup-edit',
  templateUrl: './meetup-edit.component.html',
  styleUrls: ['./meetup-edit.component.css']
})
export class MeetupEditComponent implements OnInit {
  meetup: MeetupDto | null = null;
  loading = false;
  submitting = false;
  isNew = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: MeetupService,
    private snack: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam === 'new' || !idParam) {
      this.isNew = true;
      this.meetup = null;
      return;
    }

    const id = Number(idParam);
    this.loading = true;
    // try server getById first, fallback to getAll filter if 404
    this.service.getById(id).subscribe({
      next: m => { this.meetup = m; this.loading = false; },
      error: () => {
        // fallback: load all and find
        this.service.getAll().subscribe(list => {
          this.meetup = list.find(x => x.id === id) ?? null;
          this.loading = false;
        }, err => {
          this.snack.open('Ne mogu da učitam meetup', 'Zatvori', { duration: 4000 });
          this.loading = false;
        });
      }
    });
  }

  onCancel() {
    this.router.navigate(['/stakeholders/meetups']);
  }

  onSave(dto: MeetupDto) {
    this.submitting = true;
    if (dto.id) {
      this.service.update(dto.id, dto).subscribe({
        next: () => {
          this.gaService.event('update_meetup', 'community', dto.name);
          this.snack.open('Uspešno sačuvano', 'OK', { duration: 3000 });
          this.submitting = false;
          this.router.navigate(['/stakeholders/meetups']);
        },
        error: (err) => {
          this.snack.open('Greška pri čuvanju', 'Zatvori', { duration: 4000 });
          this.submitting = false;
        }
      });
    } else {
      this.service.create(dto).subscribe({
        next: () => {
          this.gaService.event('create_meetup', 'community', dto.name);
          this.snack.open('Uspešno kreirano', 'OK', { duration: 3000 });
          this.submitting = false;
          this.router.navigate(['/stakeholders/meetups']);
        },
        error: () => {
          this.snack.open('Greška pri kreiranju', 'Zatvori', { duration: 4000 });
          this.submitting = false;
        }
      });
    }
  }
}
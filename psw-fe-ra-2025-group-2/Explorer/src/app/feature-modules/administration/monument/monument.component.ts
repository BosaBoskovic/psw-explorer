import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AdministrationService } from '../administration.service';
import { Monument } from '../model/monument.model';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { MapPoint } from 'src/app/shared/map/map.component';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-monument',
  templateUrl: './monument.component.html',
  styleUrls: ['./monument.component.css'],
})
export class MonumentComponent implements OnInit {

  monuments: Monument[] = [];
  mapPoints: MapPoint[] = [];
  selectedMonument: Monument | null = null;
  shouldRenderMonumentForm: boolean = false;
  shouldEdit: boolean = false;

  constructor(
    private service: AdministrationService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private gaService: GoogleAnalyticsService
  ) { }

  ngOnInit(): void {
    this.getMonuments();
  }

  getMonuments(): void {
    this.service.getMonument().subscribe({
      next: (result: PagedResults<Monument>) => {
        this.monuments = result.results;

        this.mapPoints = this.monuments.map(monument => ({
          lat: monument.latitude,
          lng: monument.longitude,
          label: monument.name,
          popupText: `<strong>${monument.name}</strong><br>${monument.description}<br>Year: ${monument.yearOfCreation}.`
        }));
      },
      error: (err) => {
        console.error('Error loading monuments:', err);
        this.snackBar.open('Error loading monuments.', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  deleteMonument(id: number): void {
    if (!confirm('Are you sure you want to delete this monument?')) {
      return;
    }

    this.service.deleteMonument(id).subscribe({
      next: () => {
        this.gaService.event('delete_monument', 'admin_monument', `ID: ${id}`);
        this.snackBar.open('Monument successfully deleted!', 'Close', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.getMonuments();
      },
      error: (err) => {
        console.error('Error deleting monument:', err);
        this.snackBar.open('Error deleting monument.', 'Close', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  onEditClicked(monument: Monument): void {
    this.selectedMonument = monument;
    this.shouldRenderMonumentForm = true;
    this.shouldEdit = true;
  }

  onAddClicked(): void {
    this.selectedMonument = null;
    this.shouldEdit = false;
    this.shouldRenderMonumentForm = true;
  }

  onFormCompleted(): void {
    this.shouldRenderMonumentForm = false;
    this.selectedMonument = null;
    this.getMonuments();
  }

  
}
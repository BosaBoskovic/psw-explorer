import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PlannerService } from '../services/planner.service';
import { FullTourInfoDto } from '../model/planner.model';
import { TourService } from 'src/app/feature-modules/tour-authoring/services/tour.service';
import { Tour } from 'src/app/feature-modules/tour-authoring/models/tour.model';

export interface TourDetailsDialogData {
  tourId: number;
  tourName: string;
}

@Component({
  selector: 'app-tour-details-dialog',
  templateUrl: './tour-details-dialog.component.html',
  styleUrls: ['./tour-details-dialog.component.css']
})
export class TourDetailsDialogComponent implements OnInit {
  tourDetails?: FullTourInfoDto;
  loading = true;
  error = false;
  tourPublic?: Tour;
  displayCurrency: 'EUR' | 'RSD' = 'EUR';
  exchangeRate = 117.5; // fallback rate

  constructor(
    private plannerService: PlannerService,
    private tourService: TourService,
    public dialogRef: MatDialogRef<TourDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TourDetailsDialogData
  ) {}

  ngOnInit(): void {
    this.loadTourDetails();
  }

  loadTourDetails(): void {
    this.loading = true;
    this.error = false;
    
    this.plannerService.getTourPlannerDetails(this.data.tourId).subscribe({
      next: (details) => {
        this.tourDetails = details;
        this.loading = false;
        // If backend did not include averageCost in planner-details, fall back to fetching the public tour
        if (!this.tourDetails?.averageCost) {
          this.tourService.getTourPublic(this.data.tourId).subscribe({
            next: (t) => { this.tourPublic = t; },
            error: () => { /* ignore */ }
          });
        }
      },
      error: (err) => {
        console.error('Error loading tour details:', err);
        this.error = true;
        this.loading = false;
      }
    });
  }

  convertToEur(value: number, fromCurrency: string): number {
    if (!value) return 0;
    if (!fromCurrency) fromCurrency = 'RSD';
    if (fromCurrency.toUpperCase() === 'EUR') return value;
    return value / this.exchangeRate;
  }

  convertToRsd(value: number, fromCurrency: string): number {
    if (!value) return 0;
    if (!fromCurrency) fromCurrency = 'RSD';
    if (fromCurrency.toUpperCase() === 'RSD') return value;
    return value * this.exchangeRate;
  }

  formatCurrencyValue(value?: number): string {
    if (value == null) return '—';
    const ac = this.tourDetails?.averageCost || this.tourPublic?.averageCost;
    if (!ac) return '—';
    const from = (ac.currency || 'RSD').toUpperCase();
    let v = value;
    if (this.displayCurrency === 'EUR') {
      v = this.convertToEur(value, from);
      return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(v) + ' €';
    } else {
      v = this.convertToRsd(value, from);
      return new Intl.NumberFormat('sr-RS').format(v) + ' RSD';
    }
  }

  getDifficultyLabel(difficulty: number): string {
    const labels: { [key: number]: string } = {
      1: 'Easy',
      2: 'Moderate',
      3: 'Challenging',
      4: 'Difficult',
      5: 'Expert'
    };
    return labels[difficulty] || 'Unknown';
  }

  getDifficultyClass(difficulty: number): string {
    const classes: { [key: number]: string } = {
      1: 'difficulty-easy',
      2: 'difficulty-moderate',
      3: 'difficulty-challenging',
      4: 'difficulty-difficult',
      5: 'difficulty-expert'
    };
    return classes[difficulty] || '';
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
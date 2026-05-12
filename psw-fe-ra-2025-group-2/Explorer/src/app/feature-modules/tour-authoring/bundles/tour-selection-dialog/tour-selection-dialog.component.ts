import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TourService } from '../../services/tour.service';
import { Tour } from '../../models/tour.model';

export interface TourSelectionDialogData {
  selectedTourIds: number[];
}

@Component({
  selector: 'xp-tour-selection-dialog',
  templateUrl: './tour-selection-dialog.component.html',
  styleUrls: ['./tour-selection-dialog.component.css']
})
export class TourSelectionDialogComponent implements OnInit {
  availableTours: Tour[] = [];
  selectedTourIds: number[] = [];
  loading = false;
  errorMessage = '';

  constructor(
    private dialogRef: MatDialogRef<TourSelectionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: TourSelectionDialogData,
    private tourService: TourService
  ) {
    this.selectedTourIds = [...(data.selectedTourIds || [])];
  }

  ngOnInit(): void {
    this.loadPublishedTours();
  }

  loadPublishedTours(): void {
    this.loading = true;
    this.errorMessage = '';

    this.tourService.getPublishedToursForAuthor().subscribe({
      next: (tours: Tour[]) => {
        this.availableTours = tours;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading tours:', err);
        this.errorMessage = 'Failed to load tours';
        this.loading = false;
      }
    });
  }

  toggleTourSelection(tourId: number): void {
    const index = this.selectedTourIds.indexOf(tourId);
    if (index > -1) {
      this.selectedTourIds.splice(index, 1);
    } else {
      this.selectedTourIds.push(tourId);
    }
  }

  isTourSelected(tourId: number): boolean {
    return this.selectedTourIds.includes(tourId);
  }

  getSelectedToursCount(): number {
    return this.selectedTourIds.length;
  }

  onConfirm(): void {
    this.dialogRef.close(this.selectedTourIds);
  }

  onCancel(): void {
    this.dialogRef.close(null);
  }
}

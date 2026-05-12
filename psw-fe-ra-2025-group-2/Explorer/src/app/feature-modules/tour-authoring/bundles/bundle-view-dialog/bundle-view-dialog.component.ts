import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Bundle } from '../../models/bundles.model';
import { Tour } from '../../models/tour.model';
import { TourService } from '../../services/tour.service';

@Component({
  selector: 'xp-bundle-view-dialog',
  templateUrl: './bundle-view-dialog.component.html',
  styleUrls: ['./bundle-view-dialog.component.css']
})
export class BundleViewDialogComponent implements OnInit {
  bundle: Bundle;
  tours: Tour[] = [];
  loading = true;

  constructor(
    public dialogRef: MatDialogRef<BundleViewDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { bundle: Bundle },
    private tourService: TourService
  ) {
    this.bundle = data.bundle;
  }

  ngOnInit(): void {
    this.loadTours();
  }

  loadTours(): void {
    this.loading = true;
    // Load all tours and filter by bundle's tourIds
    this.tourService.getTours().subscribe({
      next: (tours) => {
        this.tours = tours.filter(t => this.bundle.tourIds.includes(t.id!));
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading tours:', err);
        this.loading = false;
      }
    });
  }

  getStatusLabel(): string {
    const status = this.bundle.status as any;
    if (status === 0 || status === 'Draft') return 'Draft';
    if (status === 1 || status === 'Published') return 'Published';
    if (status === 2 || status === 'Archived') return 'Archived';
    return 'Unknown';
  }

  getStatusClass(): string {
    const status = this.bundle.status as any;
    if (status === 0 || status === 'Draft') return 'status-draft';
    if (status === 1 || status === 'Published') return 'status-published';
    if (status === 2 || status === 'Archived') return 'status-archived';
    return '';
  }

  calculateSavings(): number {
    return this.bundle.totalToursPrice - this.bundle.price;
  }

  getSavingsPercentage(): number {
    if (this.bundle.totalToursPrice === 0) return 0;
    return (this.calculateSavings() / this.bundle.totalToursPrice) * 100;
  }

  close(): void {
    this.dialogRef.close();
  }
}

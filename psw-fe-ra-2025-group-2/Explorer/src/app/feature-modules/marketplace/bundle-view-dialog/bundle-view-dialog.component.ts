import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BundleService } from '../bundle.service';
import { TourService } from '../../tour-authoring/services/tour.service';


@Component({
  selector: 'xp-bundle-view-dialog',
  templateUrl: './bundle-view-dialog.component.html',
   styleUrls: ['./bundle-view-dialog.component.css']
})
export class BundleViewDialogComponent implements OnInit {

  bundle: any;
  tours: any[] = [];
  loading = true;
  errorMessage = '';

  constructor(
    @Inject(MAT_DIALOG_DATA) private data: { bundleId: number },
    private dialogRef: MatDialogRef<BundleViewDialogComponent>,
    private bundleService: BundleService,
    private tourService: TourService
  ) {}

  
  ngOnInit(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bundleService.getById(this.data.bundleId).subscribe({
      next: (bundle) => {
        this.bundle = bundle;

        const ids: number[] = bundle?.tourIds ?? [];
        if (ids.length === 0) {
          this.loading = false;
          return;
        }

      
        this.tourService.getPublicToursByIds(ids).subscribe({
          next: (tours) => {
            this.tours = tours;
            this.loading = false;
          },
          error: (err) => {
            this.errorMessage = err?.message ?? 'Failed to load tours.';
            this.loading = false;
          }
        });
      },
      error: (err) => {
        this.errorMessage = err?.message ?? 'Failed to load bundle.';
        this.loading = false;
      }
    });
  }
  close(): void {
    this.dialogRef.close();
  }
}

import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BundleService } from '../services/bundles.service';
import { TourService } from '../services/tour.service';
import { CreateBundleDto, UpdateBundleDto, Bundle } from '../models/bundles.model';
import { Tour } from '../models/tour.model';
import { TourSelectionDialogComponent } from './tour-selection-dialog/tour-selection-dialog.component';

@Component({
  selector: 'xp-bundle-form',
  templateUrl: './bundles-form.component.html',
  styleUrls: ['./bundles-form.component.css']
})
export class BundleFormComponent implements OnInit {
  bundleForm: FormGroup;
  availableTours: Tour[] = [];
  selectedTours: Tour[] = [];
  selectedTourIds: number[] = [];
  loading = false;
  isEditMode = false;
  bundleId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private bundleService: BundleService,
    private tourService: TourService,
    private router: Router,
    private route: ActivatedRoute,
    private dialog: MatDialog
  ) {
    this.bundleForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      price: [0, [Validators.required, Validators.min(0)]]
    });
  }

  createBundle(): void {
  this.router.navigate(['/author/bundles/create']);
    }

  ngOnInit(): void {
    this.loadPublishedTours();

    // Check if edit mode
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.bundleId = +params['id'];
        this.loadBundle(this.bundleId);
      }
    });
  }

  openTourSelectionDialog(): void {
    const dialogRef = this.dialog.open(TourSelectionDialogComponent, {
      width: '600px',
      maxHeight: '80vh',
      data: { selectedTourIds: this.selectedTourIds }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result !== null && result !== undefined) {
        this.selectedTourIds = result;
        // Update availableTours to show selected ones
        this.updateSelectedToursDisplay();
      }
    });
  }

  updateSelectedToursDisplay(): void {
    // Filter availableTours to only show selected ones for display
    if (this.selectedTourIds.length > 0) {
      this.tourService.getPublishedToursForAuthor().subscribe({
        next: (tours: Tour[]) => {
          this.selectedTours = tours.filter(t => this.selectedTourIds.includes(t.id!));
        }
      });
    } else {
      this.selectedTours = [];
    }
  }

  loadPublishedTours(): void {
  this.loading = true;
  
  this.tourService.getPublishedToursForAuthor().subscribe({
    next: (tours: Tour[]) => {
      this.availableTours = tours;
      this.loading = false;
    },
    error: (err: any) => {
      console.error('Error loading tours:', err);
      this.loading = false;
    }
  });
}

  loadBundle(id: number): void {
    this.bundleService.getById(id).subscribe({
      next: (bundle: Bundle) => {
        this.bundleForm.patchValue({
          name: bundle.name,
          price: bundle.price
        });
        this.selectedTourIds = bundle.tourIds;
        this.updateSelectedToursDisplay();
      },
      error: (err: any) => {
        console.error('Error loading bundle:', err);
        alert('Failed to load bundle');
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

  getTotalToursPrice(): number {
    return this.selectedTours.reduce((sum, tour) => sum + (tour.price || 0), 0);
  }

  getSelectedToursCount(): number {
    return this.selectedTourIds.length;
  }

  canPublish(): boolean {
    return this.selectedTourIds.length >= 2;
  }

  onSubmit(): void {
    if (this.bundleForm.invalid) {
      alert('Please fill all required fields');
      return;
    }

    if (this.selectedTourIds.length < 2) {
      alert('Please select at least 2 tours for the bundle');
      return;
    }

    const formValue = this.bundleForm.value;

    if (this.isEditMode && this.bundleId) {
      // Update existing bundle
      const dto: UpdateBundleDto = {
        name: formValue.name,
        price: formValue.price,
        tourIds: this.selectedTourIds,
        totalToursPrice: this.getTotalToursPrice()
      };

      this.bundleService.update(this.bundleId, dto).subscribe({
        next: () => {
          alert('Bundle updated successfully');
          this.router.navigate(['/author/bundles']);
        },
        error: (err: any) => {
          console.error('Error updating bundle:', err);
          alert('Failed to update bundle');
        }
      });
    } else {
      // Create new bundle
      const dto: CreateBundleDto = {
        name: formValue.name,
        price: formValue.price,
        tourIds: this.selectedTourIds,
        totalToursPrice: this.getTotalToursPrice()
      };

      this.bundleService.create(dto).subscribe({
        next: () => {
          alert('Bundle created successfully');
          this.router.navigate(['/author/bundles']);
        },
        error: (err: any) => {
          console.error('Error creating bundle:', err);
          alert('Failed to create bundle');
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/author/bundles']);
  }
}
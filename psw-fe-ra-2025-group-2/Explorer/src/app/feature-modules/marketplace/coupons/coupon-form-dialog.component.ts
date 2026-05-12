import { Component, Inject, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Coupon } from '../model/coupon.model';
import { TourService } from '../../tour-authoring/services/tour.service';
import { Tour } from '../../tour-authoring/models/tour.model';

@Component({
  selector: 'xp-coupon-form-dialog',
  templateUrl: './coupon-form-dialog.component.html',
  styleUrls: ['./coupon-form-dialog.component.css'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'coupon-form-dialog' }
})
export class CouponFormDialogComponent implements OnInit {
  couponForm: FormGroup;
  isEditMode: boolean;
  tours: Tour[] = [];

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<CouponFormDialogComponent>,
    private tourService: TourService,
    @Inject(MAT_DIALOG_DATA) public data: Coupon | null
  ) {
    this.isEditMode = !!data;

    this.couponForm = this.fb.group({
      code: [
        data?.code || '',
        [ Validators.pattern(/^[A-Z0-9]+$/)]
      ],
      discountPercentage: [
        data?.discountPercentage || null,
        [Validators.required, Validators.min(1), Validators.max(100)]
      ],
      tourId: [data?.tourId || null],
      validUntil: [data?.validUntil || null]
    });
  }

  ngOnInit(): void {
    this.loadAuthorTours();
  }

  loadAuthorTours(): void {
    this.tourService.getTours().subscribe({
      next: (tours) => {
        this.tours = tours;
      },
      error: (err) => {
        console.error('Error loading tours:', err);
      }
    });
  }

  save(): void {
    if (this.couponForm.valid) {
      const formValue = this.couponForm.value;
      
      const dto = {
        code: formValue.code,
        discountPercentage: formValue.discountPercentage,
        tourId: formValue.tourId || undefined,
        validUntil: formValue.validUntil ? this.formatDateForBackend(formValue.validUntil) : null
      };

      this.dialogRef.close(dto);
    }
  }

  private formatDateForBackend(dateString: string): string {
  if (!dateString) return '';
  
  if (dateString.includes('T')) {
    return dateString;
  }
  
  const date = new Date(dateString);
  date.setHours(23, 59, 59, 999);
  return date.toISOString();
}
}
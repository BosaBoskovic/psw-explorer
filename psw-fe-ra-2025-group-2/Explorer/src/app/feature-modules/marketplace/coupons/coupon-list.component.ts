import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CouponService } from '../coupon.service';
import { Coupon } from '../model/coupon.model';
import { CouponFormDialogComponent } from '../coupons/coupon-form-dialog.component';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-coupon-list',
  templateUrl: './coupon-list.component.html',
  styleUrls: ['./coupon-list.component.css']
})
export class CouponListComponent implements OnInit {
  coupons: Coupon[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private couponService: CouponService,
    private dialog: MatDialog,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.loadCoupons();
  }

  loadCoupons(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.couponService.getAll().subscribe({
      next: (coupons) => {
        this.coupons = coupons.sort((a, b) => {
        const dateA = a.validUntil ? new Date(a.validUntil).getTime() : 0;
        const dateB = b.validUntil ? new Date(b.validUntil).getTime() : 0;
        return dateB - dateA;
      });
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.message || 'Error loading coupons';
        this.isLoading = false;
        this.coupons = [];
      }
    });
  }


  openCreateDialog(): void {
    const dialogRef = this.dialog.open(CouponFormDialogComponent, {
      width: '500px',
      data: null
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.createCoupon(result);
      }
    });
  }

  openEditDialog(coupon: Coupon): void {
    const dialogRef = this.dialog.open(CouponFormDialogComponent, {
      width: '500px',
      data: coupon
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.updateCoupon(coupon.code, result);
      }
    });
  }

createCoupon(dto: any): void {
  this.isLoading = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.couponService.create(dto).subscribe({
    next: (coupon) => {
      this.gaService.event('create_coupon', 'authoring', `Code: ${coupon.code}`);
      this.successMessage = 'Coupon created successfully!';
      this.loadCoupons(); // Učitaj sve kupone ponovo
      this.clearMessagesAfterDelay();
    },
    error: (error) => {
      this.errorMessage = error.message || 'Error creating coupon';
      this.isLoading = false;
    }
  });
}

updateCoupon(code: string, dto: any): void {
  this.isLoading = true;
  this.errorMessage = '';
  this.successMessage = '';

  this.couponService.update(code, dto).subscribe({
    next: (coupon) => {
      this.gaService.event('update_coupon', 'authoring', `Code: ${coupon.code}`);
      this.successMessage = 'Coupon updated successfully!';
      this.loadCoupons(); // Učitaj sve kupone ponovo
      this.clearMessagesAfterDelay();
    },
    error: (error) => {
      this.errorMessage = error.message || 'Error updating coupon';
      this.isLoading = false;
    }
  });
}

  deleteCoupon(code: string): void {
    if (!confirm(`Are you sure you want to delete coupon "${code}"?`)) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.couponService.delete(code).subscribe({
      next: () => {
        this.gaService.event('delete_coupon', 'authoring', `Code: ${code}`);
        this.successMessage = 'Coupon deleted successfully!';
        this.coupons = this.coupons.filter(c => c.code !== code);
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      },
      error: (error) => {
        this.errorMessage = error.message || 'Error deleting coupon';
        this.isLoading = false;
      }
    });
  }

  private clearMessagesAfterDelay(): void {
    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 3000);
  }
}
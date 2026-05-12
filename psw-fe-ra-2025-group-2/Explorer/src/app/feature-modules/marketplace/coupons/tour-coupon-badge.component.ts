import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-tour-coupon-badge',
  template: `
    <button 
      mat-icon-button 
      (click)="goToCoupons()" 
      [matTooltip]="'Manage coupons for this tour'"
      color="accent"
      class="coupon-badge-btn">
      <mat-icon>local_offer</mat-icon>
    </button>
  `,
  styles: [`
    .coupon-badge-btn {
      transition: transform 0.2s ease;
    }
    
    .coupon-badge-btn:hover {
      transform: scale(1.1);
    }
  `]
})
export class TourCouponBadgeComponent {
  @Input() tourId!: number;

  constructor(private router: Router) {}

  goToCoupons(): void {
    this.router.navigate(['/author/coupons'], { 
      queryParams: { tourId: this.tourId } 
    });
  }
}
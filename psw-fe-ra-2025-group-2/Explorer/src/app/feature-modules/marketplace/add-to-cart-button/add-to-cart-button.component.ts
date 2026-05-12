import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { ShoppingCartService } from '../shopping-cart.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

export enum TourStatus {
  Draft = 0,
  Published = 1,
  Archived = 2
}

@Component({
  selector: 'xp-add-to-cart-button',
  templateUrl: './add-to-cart-button.component.html',
  styleUrls: ['./add-to-cart-button.component.css']
})
export class AddToCartButtonComponent implements OnInit {
  @Input() tourId?: number;
  @Input() tourStatus?: TourStatus;
  @Input() itemType: 'TOUR' | 'BUNDLE' = 'TOUR';
  @Input() bundleId?: number;

  @Input() disabled = false;
  @Output() added = new EventEmitter<void>();
  @Output() error = new EventEmitter<string>();

  isLoading = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';
  isTourist = false;

  constructor(
    private cartService: ShoppingCartService,
    private authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.isTourist = this.authService.user$.value.role.toLowerCase() === 'tourist';
  }

  get canAddToCart(): boolean {
  if (!this.isTourist || this.disabled) return false;

  if (this.itemType === 'BUNDLE') return this.bundleId != null;


  return this.tourId != null && this.tourStatus === TourStatus.Published;
}


  get buttonTooltip(): string {
    if (!this.isTourist) {
      return 'Only tourists can add tours to cart';
    }
    if (this.tourStatus === TourStatus.Draft) {
      return 'The tour has not been published yet';
    }
    if (this.tourStatus === TourStatus.Archived) {
      return 'The tour is archived.';
    }
    if (this.tourStatus !== TourStatus.Published) {
      return 'The tour is not available for purchase';
    }
    return 'Add to cart';
  }

  addToCart(): void {
  if (!this.canAddToCart || this.isLoading) return;

  this.isLoading = true;
  this.message = '';

  const request$ =
    this.itemType === 'BUNDLE'
      ? this.cartService.addBundle(this.bundleId!)
      : this.cartService.addItem(this.tourId!);

  request$.subscribe({
    next: () => {
      this.gaService.event('add_to_cart', 'ecommerce',
        this.itemType === 'BUNDLE' ? `Bundle ID: ${this.bundleId}` : `Tour ID: ${this.tourId}`
      );
      this.showMessage('Item added to cart', 'success');
      this.added.emit();
      this.isLoading = false;
    },
    error: (err) => {
      const errorMessage = err.message || 'An error occurred, please try again';
      this.showMessage(errorMessage, 'error');
      this.error.emit(errorMessage);
      this.isLoading = false;
    }
  });
}



  private showMessage(text: string, type: 'success' | 'error'): void {
    this.message = text;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
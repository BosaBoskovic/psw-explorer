import { AfterViewInit, Component, OnInit } from '@angular/core';
import { ShoppingCartService } from '../shopping-cart.service';
import { ShoppingCart } from '../model/shopping-cart.model';
import { OrderItem } from '../model/order-item.model';
import { CouponService } from '../coupon.service';
import { Coupon } from '../model/coupon.model';
import { HttpErrorResponse } from '@angular/common/http';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MarketplaceService } from '../marketplace.service';
import { Tour } from '../../tour-authoring/models/tour.model'; 

@Component({
  selector: 'xp-shopping-cart',
  templateUrl: './shopping-cart.component.html',
  styleUrls: ['./shopping-cart.component.css']
})
export class ShoppingCartComponent implements OnInit, AfterViewInit {
  cart: ShoppingCart | null = null;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  user: User | null = null;
  tourDetails: Record<number, Tour> = {};


  //Coupon
  couponCode = '';
  appliedCoupon: Coupon | null = null;
  discountAmount = 0;
  finalPrice = 0;

  //TOOLTIPS
  tooltipsEnabled = true;
  private tooltipsShown = {
    empty: false,
    checkout: false,
    coupon: false
  };

  constructor(private cartService: ShoppingCartService,
              private couponService: CouponService,
              private gaService: GoogleAnalyticsService,
              private tooltipService: TooltipService,
              private helpService: HelpService,
              private authService: AuthService,
              private marketplaceService: MarketplaceService
  ) {}

  ngOnInit(): void {
    this.helpService.getHelpSettings().subscribe({
      next: (settings) => {
        this.tooltipsEnabled = settings.showTooltips;
      }
    });

    this.loadCart();
  }

  ngAfterViewInit(): void {
    this.authService.user$.subscribe((user: User | null) => {
      this.user = user;

      if (this.user?.role !== 'tourist') return;

      setTimeout(() => {
        if (this.tooltipsEnabled) {
          if (this.isEmpty && !this.tooltipsShown.empty) {
            this.showTooltip('CART_EMPTY');
            this.tooltipsShown.empty = true;
          } else if (!this.isEmpty) {
            if (!this.tooltipsShown.checkout) {
              this.showTooltip('CART_CHECKOUT');
              this.tooltipsShown.checkout = true;
            }
          }
        }
      }, 1500);
    });
  }


  private showTooltip(configKey: string): void {
    if (!this.tooltipsEnabled) return;
    if (this.user?.role !== 'tourist') return;
    
    const config = TOOLTIP_CONFIGS[configKey];
    if (config) {
      this.tooltipService.show(config, this.user?.role);
    }
  }

  onCheckout(): void {
    if (!this.cart || this.cart.items.length === 0) {
      this.errorMessage = 'Your cart is empty';
      this.clearMessagesAfterDelay();
      return;
    }
    
  const totalAmount = this.appliedCoupon ? this.finalPrice : this.cart.totalPrice.amount;

  if (!confirm(`Are you sure you want to complete your purchase? Total: ${this.formatPrice(totalAmount, this.cart.totalPrice.currency)}`)) {
    return;
  }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

  this.gaService.event('begin_checkout', 'ecommerce', `Total: ${totalAmount} ${this.cart.totalPrice.currency}`);

  this.cartService.checkout(this.appliedCoupon?.code).subscribe({
      next: (tokens) => {
        this.gaService.event('purchase', 'ecommerce', `Completed: ${totalAmount} ${this.cart!.totalPrice.currency}`);
        
        if (this.appliedCoupon) {
          this.gaService.event('coupon_used', 'ecommerce', `Code: ${this.appliedCoupon.code}, Discount: ${this.appliedCoupon.discountPercentage}%`);
        }

        this.cartService.clearCart().subscribe({
          next: () => {
            this.appliedCoupon = null;
            this.couponCode = '';
            this.loadCart();
            this.successMessage = 'Purchase completed successfully!';
          },
          error: (error) => {
            console.error('Error clearing cart:', error);
            this.loadCart();
          }
        });
      },
      error: (error: HttpErrorResponse) => {
        const msg =
          typeof error.error === 'string'
            ? error.error
            : (error.error?.message ?? error.message ?? 'Error completing purchase');

        this.errorMessage =
          msg === 'Not enough AC for this purchase'
            ? 'Not enough AC for this purchase'
            : msg;

        this.isLoading = false;
        this.clearMessagesAfterDelay();
      }
    });
  }

  applyCoupon(): void {
  if (!this.couponCode.trim()) {
    this.errorMessage = 'Please enter a coupon code';
    return;
  }

  this.isLoading = true;
  this.errorMessage = '';
  this.successMessage = '';

  const code = this.couponCode.trim().toUpperCase();

  this.couponService.validateCoupon(code).subscribe({
    next: (coupon) => {
      // Proveri expiry date
      if (coupon.validUntil) {
        const expDate = new Date(coupon.validUntil);
        if (expDate < new Date()) {
          this.errorMessage = 'This coupon has expired';
          this.isLoading = false;
          return;
        }
      }

      // Check if coupon applies to any tour in cart
      if (coupon.tourId) {
        const hasTour = this.cart?.items.some(item => item.tourId === coupon.tourId);
        if (!hasTour) {
          this.errorMessage = 'This coupon does not apply to any items in your cart';
          this.isLoading = false;
          return;
        }
      } else {
        // General author coupon - check if any tours from this author exist in cart
        // Ovde bi trebalo da pozoveš backend da dobiješ tour info sa authorId
        // Ili jednostavno primeni na najskuplju turu u celoj korpi
      }

      this.appliedCoupon = coupon;
      this.calculateDiscount();
      this.successMessage = `Coupon "${coupon.code}" applied! You saved ${coupon.discountPercentage}%`;
      this.gaService.event('apply_coupon', 'ecommerce', `Code: ${coupon.code}`);
      this.isLoading = false;
      this.clearMessagesAfterDelay();
    },
    error: (error) => {
      this.errorMessage = error.message || 'Invalid coupon code';
      this.isLoading = false;
    }
  });
}

calculateDiscount(): void {
  if (!this.cart || !this.appliedCoupon) {
    this.discountAmount = 0;
    this.finalPrice = this.cart?.totalPrice.amount || 0;
    return;
  }

  let applicableAmount = 0;

  // 1️⃣ Coupon for specific tour
  if (this.appliedCoupon.tourId) {
    const applicableItems = this.cart.items.filter(
      item => item.tourId === this.appliedCoupon!.tourId
    );

    if (applicableItems.length === 0) {
      this.errorMessage = 'This coupon does not apply to any items in your cart';
      this.removeCoupon();
      return;
    }

    applicableAmount = applicableItems.reduce(
      (sum, item) => sum + item.price.amount,
      0
    );
  }

  // 2️⃣ GLOBAL coupon (NO author, NO tour)
  else if (!this.appliedCoupon.authorId) {
    const mostExpensiveItem = this.cart.items.reduce((prev, curr) =>
      prev.price.amount > curr.price.amount ? prev : curr
    );

    applicableAmount = mostExpensiveItem.price.amount;
  }

  // 3️⃣ Author coupon
  else {
    const authorItems = this.cart.items.filter(
      item => item.authorId === this.appliedCoupon!.authorId
    );

    if (authorItems.length === 0) {
      this.errorMessage =
        'This coupon cannot be applied because there are no tours from this author in your cart';
      this.removeCoupon();
      return;
    }

    const mostExpensiveItem = authorItems.reduce((prev, curr) =>
      prev.price.amount > curr.price.amount ? prev : curr
    );

    applicableAmount = mostExpensiveItem.price.amount;
  }

  this.discountAmount =
    (applicableAmount * this.appliedCoupon.discountPercentage) / 100;

  this.finalPrice = this.cart.totalPrice.amount - this.discountAmount;
}


  removeCoupon(): void {
    this.appliedCoupon = null;
    this.couponCode = '';
    this.discountAmount = 0;
    this.finalPrice = this.cart?.totalPrice.amount || 0;
    //this.successMessage = 'Coupon removed';
    this.gaService.event('remove_coupon', 'ecommerce', 'User removed coupon');
    //this.clearMessagesAfterDelay();
  }
  
  loadCart(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.cartService.getCart().subscribe({
      next: (cart) => {
        this.cart = cart;
        this.loadTourDetails(cart.items);


        if (this.appliedCoupon) {
          if (cart.items.length === 0) {
            this.removeCoupon();
          } else {
            this.calculateDiscount();
          }
        }

        this.isLoading = false;

        if (cart.items.length > 0) {
          this.gaService.event('view_cart', 'ecommerce', `Items count: ${cart.items.length}`);
        }
      },
      error: (error: HttpErrorResponse) => {
        const msg =
          typeof error.error === 'string'
            ? error.error
            : (error.error?.message ?? error.message ?? 'Error loading cart');

        this.errorMessage = msg;
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      }
    });
  }

  getTourForItem(item: OrderItem): Tour | null {
    return this.tourDetails[item.tourId] ?? null;
  }

  getKeyPointsText(tour: any): string {
    const kps = tour?.keyPoints ?? [];
    if (!kps.length) return 'No key points';
    // prilagodi polje: name/title/description
    return kps.slice(0, 3).map((kp: any) => kp.name ?? kp.title ?? 'Key point').join(' • ');
  }

  getDifficultyLabel(difficulty: number): string {
  switch (difficulty) {
    case 1: return 'Very Easy';
    case 2: return 'Easy';
    case 3: return 'Medium';
    case 4: return 'Hard';
    case 5: return 'Very Hard';
    default: return 'Unknown';
  }
}



  private loadTourDetails(items: OrderItem[]): void {
    this.tourDetails = {};

    const ids = Array.from(new Set((items ?? []).map(i => i.tourId)));
    if (ids.length === 0) return;

    forkJoin(
      ids.map(id =>
        this.marketplaceService.getTourById(id).pipe(
          catchError(() => of(null))
        )
      )
    ).subscribe(tours => {
      tours.filter(Boolean).forEach((t: any) => {
        this.tourDetails[t.id] = t;
      });
    });
  }


  removeItem(item: OrderItem): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cartService.removeItem(item.id).subscribe({
      next: (cart) => {
        this.gaService.event('remove_from_cart', 'ecommerce', `Item: ${item.tourName}`);
        this.cart = cart;

        if (this.appliedCoupon){
          if (
            this.appliedCoupon.tourId &&
            !this.cart.items.some(i => i.tourId === this.appliedCoupon!.tourId)
          ) {
            this.removeCoupon(); 
          } else {
            this.calculateDiscount(); 
          }
        }

        this.successMessage = 'Item removed from cart';
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      },
      error: (error: HttpErrorResponse) => {
        const msg =
          typeof error.error === 'string'
            ? error.error
            : (error.error?.message ?? error.message ?? 'Error removing item');

        this.errorMessage = msg;
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      }
    });
  }

  clearCart(): void {
    if (!confirm('Are you sure you want to empty your shopping cart?')) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.cartService.clearCart().subscribe({
      next: () => {
        this.gaService.event('clear_cart', 'ecommerce', 'User cleared entire cart');
        this.cart = {
          ...this.cart!,
          items: [],
          totalPrice: { amount: 0, currency: 'RSD' }
        };
        this.appliedCoupon = null;
        this.couponCode = '';
        this.discountAmount = 0;
        this.finalPrice = 0;

        this.successMessage = 'Shopping cart is empty.';
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      },
      error: (error: HttpErrorResponse) => {
        const msg =
          typeof error.error === 'string'
            ? error.error
            : (error.error?.message ?? error.message ?? 'Error emptying the shopping cart.');

        this.errorMessage = msg;
        this.isLoading = false;
        this.clearMessagesAfterDelay();
      }
    });
  }

  formatPrice(amount: number, currency: string): string {
    const symbol = currency === 'AC' ? 'AC' : currency;
    return `${amount.toFixed(2)} ${symbol}`;
  }

  getDurationMinutes(tour: Tour, transportType: number): number | null {
    const ds = tour?.durations ?? [];
    const found = ds.find(d => d.transportType === transportType);
    return found?.minutes ?? null;
  }

  formatMinutes(min: number | null | undefined): string {
    if (min == null) return '—';
    const h = Math.floor(min / 60);
    const m = min % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${m} min`;
  }

  formatLengthKm(km: number | null | undefined): string {
    if (km == null) return '—';
    return `${km.toFixed(1)} km`;
  }


  get isEmpty(): boolean {
    return !this.cart?.items || this.cart.items.length === 0;
  }

  private clearMessagesAfterDelay(): void {
    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 3000);
  }
}

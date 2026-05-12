import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { ShoppingCartService } from '../shopping-cart.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-cart-icon',
  templateUrl: './cart-icon.component.html',
  styleUrls: ['./cart-icon.component.css']
})
export class CartIconComponent implements OnInit, OnDestroy {
  itemCount = 0;
  private subscription?: Subscription;

  constructor(private cartService: ShoppingCartService,
              private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.subscription = this.cartService.cartItemCount$.subscribe(count => {
      this.itemCount = count;
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
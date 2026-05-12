import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourSearchComponent } from './tour-search/tour-search.component';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { MatButtonModule } from '@angular/material/button';
import { SharedModule } from 'src/app/shared/shared.module';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TourFiltersDialogComponent } from './tour-filters-dialog/tour-filters-dialog.component';
import { ShoppingCartComponent } from './shopping-cart/shopping-cart.component';
import { AddToCartButtonComponent } from './add-to-cart-button/add-to-cart-button.component';
import { CartIconComponent } from './cart-icon/cart-icon.component';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { CouponListComponent } from './coupons/coupon-list.component';
import { CouponFormDialogComponent } from './coupons/coupon-form-dialog.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TourBundleListComponent } from './tour-bundle-list/tour-bundle-list.component';
import { BundleViewDialogComponent } from './bundle-view-dialog/bundle-view-dialog.component';




@NgModule({
  declarations: [
    TourSearchComponent,
    ShoppingCartComponent,
    AddToCartButtonComponent,
    CartIconComponent,
    TourFiltersDialogComponent,
    CouponListComponent,
    CouponFormDialogComponent,
    TourBundleListComponent,
    BundleViewDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    SharedModule,
    RouterModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatPaginatorModule,
    MatCheckboxModule,
    ReactiveFormsModule,
  
  ],

  exports: [
    TourSearchComponent,
    ShoppingCartComponent,
    AddToCartButtonComponent,
    CartIconComponent,
    TourFiltersDialogComponent,
    CouponListComponent,
    CouponFormDialogComponent
  ]
})
export class MarketplaceModule { }
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeComponent } from './home/home.component';
import { NavbarComponent } from './navbar/navbar.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { RouterModule } from '@angular/router';
import { PublicKeyPointsModule } from '../tour-authoring/public-key-points.module';
import { MarketplaceModule } from '../marketplace/marketplace.module';
import { StakeholdersModule } from '../stakeholders/stakeholders-module';

@NgModule({
  declarations: [
    HomeComponent,
    NavbarComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    RouterModule,
    PublicKeyPointsModule,
    MarketplaceModule,
    StakeholdersModule
  ],
  exports: [
    NavbarComponent,
    HomeComponent
  ]
})
export class LayoutModule { }
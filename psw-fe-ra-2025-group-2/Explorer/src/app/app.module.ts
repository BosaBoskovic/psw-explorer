import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './infrastructure/routing/app-routing.module';
import { AppComponent } from './app.component';
import { LayoutModule } from './feature-modules/layout/layout.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MaterialModule } from './infrastructure/material/material.module';
import { AdministrationModule } from './feature-modules/administration/administration.module';
import { BlogModule } from './feature-modules/blog/blog.module';
import { MarketplaceModule } from './feature-modules/marketplace/marketplace.module';
import { TourAuthoringModule } from './feature-modules/tour-authoring/tour-authoring.module';
import { TourExecutionModule } from './feature-modules/tour-execution/tour-execution.module';
import { AuthModule } from './infrastructure/auth/auth.module';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { JwtInterceptor } from './infrastructure/auth/jwt/jwt.interceptor';
import { TouristEquipmentComponent } from './feature-modules/stakeholders/tourist-equipment/tourist-equipment/tourist-equipment.component';
import { EmergencyModeComponent } from './feature-modules/stakeholders/emergency/emergency-mode.component';
import { StakeholdersModule } from './feature-modules/stakeholders/stakeholders-module';
import { FormsModule } from '@angular/forms';
import { SharedModule } from './shared/shared.module';
import { TouristToursViewComponent } from './feature-modules/stakeholders/tourist-tours-view/tourist-tours-view.component';
import { EncountersModule } from './feature-modules/encounters/encounters.module';




@NgModule({
  declarations: [
    AppComponent,
    TouristEquipmentComponent,
    TouristToursViewComponent,
    EmergencyModeComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    StakeholdersModule,
    LayoutModule,
    BrowserAnimationsModule,
    MaterialModule,
    AdministrationModule,
    EncountersModule, 
    BlogModule,
    MarketplaceModule,
    TourAuthoringModule,
    TourExecutionModule,
    AuthModule,
    HttpClientModule,
    SharedModule,
    MarketplaceModule,
    FormsModule
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: JwtInterceptor,
      multi: true,
    },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

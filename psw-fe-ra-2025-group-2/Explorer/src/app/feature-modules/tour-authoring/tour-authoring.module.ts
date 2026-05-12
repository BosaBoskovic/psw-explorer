import { importProvidersFrom, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourListComponent } from './tour-list/tour-list.component';
import { TourFormComponent } from './tour-form/tour-form.component';
import { TourDetailsComponent } from './tour-details/tour-details.component';
import { KeyPointFormComponent } from './key-point-form/key-point-form.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { SharedModule } from '../../shared/shared.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MarketplaceModule } from '../marketplace/marketplace.module';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { PublicKeyPointsModule } from './public-key-points.module';
import { PublicToursComponent, ReviewsDialogComponent } from './public-tours/public-tours.component';
import { BundleListComponent } from './bundles/bundles-list.component';
import { BundleFormComponent } from './bundles/bundles-form.component';
import { TourSelectionDialogComponent } from './bundles/tour-selection-dialog/tour-selection-dialog.component';
import { BundleViewDialogComponent } from './bundles/bundle-view-dialog/bundle-view-dialog.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CreateEncounterDialogComponent } from './create-encounter-dialog/create-encounter-dialog.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';


@NgModule({
  declarations: [
    TourListComponent,
    TourFormComponent,
    TourDetailsComponent,
    KeyPointFormComponent,
    PublicToursComponent,
    ReviewsDialogComponent,
    BundleListComponent,
    BundleFormComponent,
    TourSelectionDialogComponent,
    BundleViewDialogComponent,
    CreateEncounterDialogComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    SharedModule,
    DragDropModule,
    MatCheckboxModule,

    PublicKeyPointsModule,
    MarketplaceModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatTabsModule,          
    MatCardModule,           
    MatProgressBarModule 

  ],
  exports: [
    TourListComponent,
    TourFormComponent,
    TourDetailsComponent
  ]
})
export class TourAuthoringModule { }
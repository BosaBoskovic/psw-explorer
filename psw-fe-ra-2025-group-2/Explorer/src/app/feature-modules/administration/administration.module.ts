import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EquipmentComponent } from './equipment/equipment.component';
import { EquipmentFormComponent } from './equipment-form/equipment-form.component';

import { TouristObjectComponent } from './tourist-object/tourist-object.component';
import { TouristObjectFormComponent } from './tourist-object-form/tourist-object-form.component';

import { AppRatingComponent } from './app-rating/app-rating.component';
import { MonumentComponent } from './monument/monument.component';
import { MonumentFormComponent } from './monument-form/monument-form.component';
import { UserListComponent } from './user-list/user-list.component';
import { AddUserComponent } from './add-user/add-user.component';
import { AuthorAwardsComponent } from './author-awards/author-awards.component';
import { AuthorAwardsFormComponent } from './author-awards-form/author-awards-form.component';

import { EncounterOverviewComponent } from './encounter-overview/encounter-overview.component';
import { EncounterFormComponent } from './encounter-form/encounter-form.component';

import { AdminWalletDepositComponent } from './admin-wallet-deposit/admin-wallet-deposit.component';

import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SharedModule } from 'src/app/shared/shared.module';
import { TourReportViewComponent } from './tour-report-view/tour-report-view.component';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressBarModule } from '@angular/material/progress-bar';


@NgModule({
  declarations: [
    EquipmentComponent,
    EquipmentFormComponent,

    TouristObjectComponent,
    TouristObjectFormComponent,

    AppRatingComponent,
    MonumentComponent,
    MonumentFormComponent,
    AuthorAwardsComponent,
    AuthorAwardsFormComponent,
    UserListComponent,
    AddUserComponent,
    EncounterOverviewComponent, 
    EncounterFormComponent,
    AdminWalletDepositComponent,
    TourReportViewComponent 
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule,
    ReactiveFormsModule,
    FormsModule,

    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatProgressBarModule
  ],
  exports: [
    EquipmentComponent,
    EquipmentFormComponent,

    TouristObjectComponent,
    TouristObjectFormComponent,

    MonumentComponent,
    MonumentFormComponent,
    UserListComponent,
    AddUserComponent,
    EncounterOverviewComponent,
    EncounterFormComponent,
    AdminWalletDepositComponent 
  ]
})
export class AdministrationModule {}

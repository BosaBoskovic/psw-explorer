import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';

import { SharedModule } from 'src/app/shared/shared.module';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RewardsModule } from './rewards/rewards.module';

import { CreateEncounterComponent } from './tourist/create-encounter.component';
import { MyRewardsComponent } from './rewards/myrewards/my-rewards.component';
import { RewardsInfoComponent } from './rewards/rewardsInfo/rewards-info.component';

@NgModule({
  declarations: [
    CreateEncounterComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,  
    MatTooltipModule,
    SharedModule,
    RewardsModule
  ],
  exports: [
    CreateEncounterComponent,
    //MyRewardsComponent,
    //RewardsInfoComponent
  ]
})
export class EncountersModule {}
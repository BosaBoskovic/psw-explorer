import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

import { MyRewardsComponent } from './myrewards/my-rewards.component';
import { RewardsInfoComponent } from './rewardsInfo/rewards-info.component';

@NgModule({
  declarations: [
    MyRewardsComponent,
    RewardsInfoComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  exports: [
    MyRewardsComponent,
    RewardsInfoComponent
  ]
})
export class RewardsModule {}
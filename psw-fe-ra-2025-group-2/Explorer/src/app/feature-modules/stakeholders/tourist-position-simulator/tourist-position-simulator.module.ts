import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TouristPositionSimulatorComponent } from './tourist-position-simulator.component';
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    TouristPositionSimulatorComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    SharedModule
  ],
  exports: [
    TouristPositionSimulatorComponent
  ]
})
export class TouristPositionSimulatorModule { }
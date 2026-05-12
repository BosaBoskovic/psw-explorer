import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapComponent } from './map/map.component';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

import { TooltipComponent } from './tooltip/tooltip.component';

@NgModule({
  declarations: [ MapComponent,
    TooltipComponent
   ],
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule 
  ],
  exports: [ MapComponent, 
    TooltipComponent
  ]
})
export class SharedModule { }

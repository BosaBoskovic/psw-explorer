import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatBadgeModule } from '@angular/material/badge';

import { SubmitPublicKeyPointComponent } from './submit-public-key-point/submit-public-key-point.component';
import { MyPublicKeyPointRequestsComponent } from './my-public-key-point-requests/my-public-key-point-requests.component';
import { AdminPublicKeyPointRequestsComponent } from './admin-public-key-point-requests/admin-public-key-point-requests.component';
import { RejectDialogComponent } from './reject-dialog/reject-dialog.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { NotificationBadgeComponent } from './notification-badge/notification-badge.component';

import { PublicKeyPointService } from './services/public-key-point.service';
import { NotificationService } from './services/notification.service';

const routes: Routes = [
  {
    path: 'my-requests',
    component: MyPublicKeyPointRequestsComponent
  },
  {
    path: 'admin/requests',
    component: AdminPublicKeyPointRequestsComponent
  },
  {
    path: 'notifications',
    component: NotificationsComponent
  }
];

@NgModule({
  declarations: [
    SubmitPublicKeyPointComponent,
    MyPublicKeyPointRequestsComponent,
    AdminPublicKeyPointRequestsComponent,
    RejectDialogComponent,
    NotificationsComponent,
    NotificationBadgeComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatBadgeModule
  ],
  providers: [
    PublicKeyPointService,
    NotificationService
  ],
  exports: [
    SubmitPublicKeyPointComponent,
    NotificationBadgeComponent
  ]
})
export class PublicKeyPointsModule { }

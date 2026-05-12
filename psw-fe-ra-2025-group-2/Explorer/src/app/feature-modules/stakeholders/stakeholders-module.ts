import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatExpansionModule } from '@angular/material/expansion';

// Material imports
import { MaterialModule } from 'src/app/infrastructure/material/material.module';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle'; 
import { MatSelectModule } from '@angular/material/select';           
import { MatFormFieldModule } from '@angular/material/form-field';    
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatListModule } from '@angular/material/list';
import { MatDialogModule } from '@angular/material/dialog';

// Shared
import { SharedModule } from 'src/app/shared/shared.module';

// Components
import { MeetupListComponent } from './components/meetup-list/meetup-list.component';
import { MeetupFormComponent } from './components/meetup-form/meetup-form.component';
import { MeetupEditComponent } from './components/meetup-edit/meetup-edit.component';
import { MarkdownPipe } from './pipes/markdown.pipe';
import { TouristPreferencesComponent } from './tourist-preferences/tourist-preferences.component';
import { UserProfileComponent } from './user-profile/user-profile.component';
import { ClubBadgesComponent } from './club-components/club-badges/club-badges.component';
import { ClubListComponent } from './club-components/club-list/club-list.component';
import { ClubFormComponent } from './club-components/club-form/club-form.component';
import { TouristMapViewComponent } from './tourist-map-view/tourist-map-view.component';
import { TouristPositionSimulatorComponent } from './tourist-position-simulator/tourist-position-simulator.component';
import { KeyPointDisplayComponent } from 'src/app/feature-modules/stakeholders/key-point-display/key-point-display.component';
import { TourChatComponent } from 'src/app/feature-modules/stakeholders/key-point-display/tour-chat-component/tour-chat.component';
import { WelcomeInstructionsDialogComponent } from './key-point-display/welcome-instructions-dialog.component'; 
import { DigitalDiaryListComponent } from './digital-diary/digital-diary-list.component';
import { DigitalDiaryFormComponent } from './digital-diary/digital-diary-form.component';
import { DigitalDiaryCreatePageComponent } from './digital-diary/digital-diary-create-page.component';
import { DigitalDiaryEditPageComponent } from './digital-diary/digital-diary-edit-page.component';

import { MessagesComponent } from './messages/messages.component';
import { ConversationDetailComponent } from './messages/conversation-detail.component';

import { OnboardingComponent } from './onboarding/onboarding.component';

import { WalletBalanceComponent } from './wallet-balance/wallet-balance.component';
import { NotificationListComponent } from './notification-list/notification-list.component';
import { EncounterMapComponent } from './encounter-map/encounter-map.component';
import { SecretUnlockedDialogComponent } from './key-point-display/secret-unlocked-dialog.component';

import { PurchaseHistoryComponent } from './purchase-history/purchase-history.component';

import { EncounterChallengeDialogComponent } from './key-point-display/challenge-dialog-component';

// Planner Components
import { PlannerCalendarComponent } from './planner/planner-calendar.component';
import { CreateScheduleDialogComponent } from './planner/create-schedule-dialog.component';
import { DayDetailsDialogComponent } from './planner/day-details-dialog.component';
import { ScheduleFormDialogComponent } from './planner/schedule-form-dialog.component';
import { TourDetailsDialogComponent } from './planner/tour-details-dialog.component';

import { PositionSimulatorDialogComponent } from './key-point-display/position-simulator-dialog.component';

import { HelpModalComponent } from './help-settings/help-settings.component';

import { ClubChatComponent } from './club-chat/club-chat.component';
import { ClubChatService } from './services/club-chat.service';

@NgModule({
  declarations: [
    UserProfileComponent,
    MeetupListComponent,
    MeetupFormComponent,
    MeetupEditComponent,
    MarkdownPipe,
    TouristPreferencesComponent,
    ClubListComponent,
    ClubFormComponent,
    ClubBadgesComponent,
    TouristMapViewComponent,
    TouristPositionSimulatorComponent,
    KeyPointDisplayComponent,
    WelcomeInstructionsDialogComponent,
    SecretUnlockedDialogComponent,  
    MessagesComponent,
    ConversationDetailComponent,
     EncounterChallengeDialogComponent,
    PositionSimulatorDialogComponent,
    DigitalDiaryListComponent,
    DigitalDiaryFormComponent,
    DigitalDiaryCreatePageComponent,
    DigitalDiaryEditPageComponent,
    EncounterMapComponent,
    WalletBalanceComponent,
    NotificationListComponent,
    PurchaseHistoryComponent,
    TourChatComponent,
    PlannerCalendarComponent,
    CreateScheduleDialogComponent,
    DayDetailsDialogComponent,
    ScheduleFormDialogComponent,
    TourDetailsDialogComponent,
    HelpModalComponent,
    OnboardingComponent,
    ClubChatComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    HttpClientModule,
    SharedModule,
    MaterialModule,
    
    // Material module imports:
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatCardModule,
    MatInputModule,
    MatSlideToggleModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressBarModule,
    MatListModule, 
    MatDialogModule,
     MatExpansionModule,
    FormsModule
  ],
  providers: [],
  exports: [
    UserProfileComponent,
    EncounterMapComponent,
    HelpModalComponent,
    OnboardingComponent
  ]
})
export class StakeholdersModule { }
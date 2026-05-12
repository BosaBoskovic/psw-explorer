import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from 'src/app/feature-modules/layout/home/home.component';
import { LoginComponent } from '../auth/login/login.component';
import { RegistrationComponent } from '../auth/registration/registration.component';
import { TouristEquipmentComponent } from 'src/app/feature-modules/stakeholders/tourist-equipment/tourist-equipment/tourist-equipment.component';

import { EquipmentComponent } from 'src/app/feature-modules/administration/equipment/equipment.component';
import { TouristObjectComponent } from 'src/app/feature-modules/administration/tourist-object/tourist-object.component';

import { AppRatingComponent } from 'src/app/feature-modules/administration/app-rating/app-rating.component';
import { MonumentComponent } from 'src/app/feature-modules/administration/monument/monument.component';
import { AuthorAwardsComponent } from 'src/app/feature-modules/administration/author-awards/author-awards.component';

import { MyBlogsComponent } from 'src/app/feature-modules/blog/my-blogs/my-blogs.component';
import { BlogFormComponent } from 'src/app/feature-modules/blog/blog-form/blog-form.component';

import { TourListComponent } from 'src/app/feature-modules/tour-authoring/tour-list/tour-list.component';
import { TourFormComponent } from 'src/app/feature-modules/tour-authoring/tour-form/tour-form.component';
import { TourDetailsComponent } from 'src/app/feature-modules/tour-authoring/tour-details/tour-details.component';
import { TourSearchComponent } from 'src/app/feature-modules/marketplace/tour-search/tour-search.component';  
import { UserProfileComponent } from 'src/app/feature-modules/stakeholders/user-profile/user-profile.component';
import { TouristPreferencesComponent } from 'src/app/feature-modules/stakeholders/tourist-preferences/tourist-preferences.component';
import { ClubListComponent } from 'src/app/feature-modules/stakeholders/club-components/club-list/club-list.component';
import { ClubFormComponent } from 'src/app/feature-modules/stakeholders/club-components/club-form/club-form.component';
import { MeetupListComponent } from 'src/app/feature-modules/stakeholders/components/meetup-list/meetup-list.component';
import { MeetupEditComponent } from 'src/app/feature-modules/stakeholders/components/meetup-edit/meetup-edit.component';
import { MeetupFormComponent } from 'src/app/feature-modules/stakeholders/components/meetup-form/meetup-form.component';
import { UserListComponent } from 'src/app/feature-modules/administration/user-list/user-list.component';
import { AddUserComponent } from 'src/app/feature-modules/administration/add-user/add-user.component';
import { TouristMapViewComponent } from 'src/app/feature-modules/stakeholders/tourist-map-view/tourist-map-view.component';
import { TouristPositionSimulatorComponent } from 'src/app/feature-modules/stakeholders/tourist-position-simulator/tourist-position-simulator.component';
import { KeyPointDisplayComponent } from 'src/app/feature-modules/stakeholders/key-point-display/key-point-display.component';
import { PublicToursComponent } from 'src/app/feature-modules/tour-authoring/public-tours/public-tours.component';
import { ShoppingCartComponent } from '../../feature-modules/marketplace/shopping-cart/shopping-cart.component';
import { CouponListComponent } from '../../feature-modules/marketplace/coupons/coupon-list.component';

import { TourReviewsComponent } from 'src/app/feature-modules/tour-execution/tour-reviews/tour-reviews.component';
import { BlogCommentsComponent } from 'src/app/feature-modules/blog/comment-list/blog-comments.component';
import { TouristToursViewComponent } from 'src/app/feature-modules/stakeholders/tourist-tours-view/tourist-tours-view.component';

import { NgxGoogleAnalyticsModule } from 'ngx-google-analytics';
import { AuthGuard } from '../auth/auth.guard';

import { DigitalDiaryListComponent } from 'src/app/feature-modules/stakeholders/digital-diary/digital-diary-list.component';
import { DigitalDiaryFormComponent } from 'src/app/feature-modules/stakeholders/digital-diary/digital-diary-form.component';
import { DigitalDiaryCreatePageComponent } from 'src/app/feature-modules/stakeholders/digital-diary/digital-diary-create-page.component';
import { DigitalDiaryEditPageComponent } from 'src/app/feature-modules/stakeholders/digital-diary/digital-diary-edit-page.component';

import { MessagesComponent } from 'src/app/feature-modules/stakeholders/messages/messages.component';
import { ConversationDetailComponent } from 'src/app/feature-modules/stakeholders/messages/conversation-detail.component';
import { EncounterOverviewComponent } from 'src/app/feature-modules/administration/encounter-overview/encounter-overview.component';
import { EncounterMapComponent } from 'src/app/feature-modules/stakeholders/encounter-map/encounter-map.component';


import { BundleListComponent } from 'src/app/feature-modules/tour-authoring/bundles/bundles-list.component';
import { BundleFormComponent } from 'src/app/feature-modules/tour-authoring/bundles/bundles-form.component';  

import { WalletBalanceComponent } from 'src/app/feature-modules/stakeholders/wallet-balance/wallet-balance.component';
import { NotificationListComponent } from 'src/app/feature-modules/stakeholders/notification-list/notification-list.component';
import { AdminWalletDepositComponent } from 'src/app/feature-modules/administration/admin-wallet-deposit/admin-wallet-deposit.component';
import { TourReportViewComponent } from 'src/app/feature-modules/administration/tour-report-view/tour-report-view.component';

import { PurchaseHistoryComponent } from 'src/app/feature-modules/stakeholders/purchase-history/purchase-history.component';
import { CreateEncounterComponent } from 'src/app/feature-modules/encounters/tourist/create-encounter.component';
import { TourBundleListComponent } from 'src/app/feature-modules/marketplace/tour-bundle-list/tour-bundle-list.component';  
import { EmergencyModeComponent } from 'src/app/feature-modules/stakeholders/emergency/emergency-mode.component';



import { PlannerCalendarComponent } from 'src/app/feature-modules/stakeholders/planner/planner-calendar.component';
import { MyRewardsComponent } from 'src/app/feature-modules/encounters/rewards/myrewards/my-rewards.component';
import { RewardsInfoComponent } from 'src/app/feature-modules/encounters/rewards/rewardsInfo/rewards-info.component';

const routes: Routes = [
  { path: 'home', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegistrationComponent },

  { path: 'search', component: TourSearchComponent },

  { path: 'tourist-equipment', component: TouristEquipmentComponent, canActivate: [AuthGuard]},
  { path: 'equipment', component: EquipmentComponent, canActivate: [AuthGuard] },
  { path: 'app-ratings', component: AppRatingComponent, canActivate: [AuthGuard]},
  { path: 'tourist-object', component: TouristObjectComponent, canActivate: [AuthGuard] },
  { path: 'monuments', component: MonumentComponent, canActivate: [AuthGuard] },
  { path: 'author-awards', component: AuthorAwardsComponent, canActivate: [AuthGuard] },

  { path: 'profile', component: UserProfileComponent, canActivate: [AuthGuard] },

  { path: 'my-blogs', component: MyBlogsComponent },
  { path: 'create-blog', component: BlogFormComponent },
  { path: 'edit-blog/:id', component: BlogFormComponent },
  { path: 'administration/users', component: UserListComponent, canActivate: [AuthGuard] },
  { path: 'administration/users/new', component: AddUserComponent, canActivate: [AuthGuard] },

  { path: 'author/tours', component: TourListComponent },
  { path: 'author/tours/new', component: TourFormComponent },
  { path: 'author/tours/:id', component: TourDetailsComponent },
  { path: 'author/tours/:id/edit', component: TourFormComponent },
  { path: 'author/bundles', component: BundleListComponent },
  { path: 'author/bundles/new', component: BundleFormComponent },
  { path: 'author/bundles/:id/edit', component: BundleFormComponent },
  

  { path: 'stakeholders/meetups', component : MeetupListComponent },
  { path: 'stakeholders/meetups/new', component : MeetupFormComponent },
  { path: 'stakeholders/meetups/:id/edit', component : MeetupEditComponent },
  
  { path: 'tourist/preferences', component: TouristPreferencesComponent, canActivate: [AuthGuard] },
  { path: 'tourist/map', component: TouristMapViewComponent, canActivate: [AuthGuard] }, 
  { path: 'tourist/position-simulator', component: TouristPositionSimulatorComponent, canActivate: [AuthGuard] },
  { path: 'tourist/emergency', component: EmergencyModeComponent },
  { path: 'tourist/tour-reviews/:id', component: TourReviewsComponent, canActivate: [AuthGuard] },
  { path: 'tourist/tours-view', component: TouristToursViewComponent, canActivate: [AuthGuard]},
  { path: 'tourist/key-point-display/:id', component: KeyPointDisplayComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries', component: DigitalDiaryListComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries/new', component: DigitalDiaryCreatePageComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries/:id/edit', component: DigitalDiaryEditPageComponent, canActivate: [AuthGuard] },
  { path: 'tourist/wallet', component: WalletBalanceComponent, canActivate: [AuthGuard] },
  { path: 'tourist/notifications', component: NotificationListComponent, canActivate: [AuthGuard] },
  { path: 'tourist/purchase-history', component: PurchaseHistoryComponent, canActivate: [AuthGuard] },

  
  { path: 'tourist/planner', component: PlannerCalendarComponent, canActivate: [AuthGuard] },
  { path: 'tourist/tour-bundle-list', component: TourBundleListComponent, canActivate: [AuthGuard] },

  
  { path: 'stakeholders/clubs', component: ClubListComponent },
  { path: 'stakeholders/clubs/new', component: ClubFormComponent, canActivate: [AuthGuard] },
  { path: 'stakeholders/clubs/:id/edit', component: ClubFormComponent, canActivate: [AuthGuard] },
  
  { path: 'messages', component: MessagesComponent, canActivate: [AuthGuard] },
  { path: 'messages/conversation/:userId', component: ConversationDetailComponent, canActivate: [AuthGuard] },
  
  { path: 'public-key-points', loadChildren: () => import('src/app/feature-modules/tour-authoring/public-key-points.module').then(m => m.PublicKeyPointsModule) },
  { path: 'tourist/tours', component: PublicToursComponent, canActivate: [AuthGuard] },
  { path: 'shopping-cart', component: ShoppingCartComponent },  
  { path: 'blog/:id/comments', component: BlogCommentsComponent },
  
  { path: 'administration/wallet-deposit', component: AdminWalletDepositComponent, canActivate: [AuthGuard] },
  
  { path: 'administration/encounters', component: EncounterOverviewComponent, canActivate: [AuthGuard] },
  { path: 'administration/tour-reports', component: TourReportViewComponent, canActivate: [AuthGuard] },
  { path: 'encounter-map', component: EncounterMapComponent },
  { path: 'tourist/encounters', component: CreateEncounterComponent, canActivate: [AuthGuard] },
  { path: 'tourist/my-rewards', component: MyRewardsComponent, canActivate: [AuthGuard] },
  { path: 'tourist/rewards-info', component: RewardsInfoComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries', component: DigitalDiaryListComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries/new', component: DigitalDiaryCreatePageComponent, canActivate: [AuthGuard] },
  { path: 'tourist/diaries/:id/edit', component: DigitalDiaryEditPageComponent, canActivate: [AuthGuard] },
  { path: 'author/coupons', component: CouponListComponent, canActivate: [AuthGuard] },

  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', redirectTo: 'home' }


];

@NgModule({
  imports: [RouterModule.forRoot(routes),
            NgxGoogleAnalyticsModule.forRoot('G-48WSX5Q0YP')
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
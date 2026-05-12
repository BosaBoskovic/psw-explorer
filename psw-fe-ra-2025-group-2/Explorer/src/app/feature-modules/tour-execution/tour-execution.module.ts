import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TourProblemListComponent } from './tour-problem-list/tour-problem-list.component';
import { TourReviewsComponent } from './tour-reviews/tour-reviews.component';


@NgModule({
  declarations: [
    TourProblemListComponent,
    TourReviewsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule.forChild([
      { path: 'tour-problems', component: TourProblemListComponent }
    ])
  ],
  exports: [
    TourReviewsComponent
  ]
})
export class TourExecutionModule { }

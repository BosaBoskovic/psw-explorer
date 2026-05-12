import { Component, OnInit } from '@angular/core';
import { AppRatingService } from '../app-rating.service';
import { AppRating } from '../model/app-rating.model';
import { AuthService } from '../../../infrastructure/auth/auth.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  templateUrl: './app-rating.component.html',
  styleUrls: ['./app-rating.component.css']
})
export class AppRatingComponent implements OnInit {

  appRatings: AppRating[] = [];
  
  page: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  hoverScore: number = 0;
  Math = Math; 

  formScore: number | null = null;
  formComment: string = '';
  isEditMode: boolean = false;
  editingRatingId: number | null = null;
  
  hasUserRated: boolean = false; 

  constructor(
    private service: AppRatingService,
    public authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    if (this.authService.isAdmin()) {
      this.loadAdminRatings(); 
    } else {
      this.loadUserRating();
    }
  }

  loadUserRating(): void {
    this.service.getUserRating().subscribe({
      next: (ratings: AppRating[]) => {
        this.appRatings = ratings; 
        
        this.hasUserRated = ratings.length > 0;
      },
      error: (err) => console.log('Error loading user rating', err)
    });
  }

  loadAdminRatings(): void {
    this.service.getAppRatings(this.page, this.pageSize).subscribe({
      next: (result: any) => {
        this.appRatings = result.results;
        this.totalCount = result.totalCount;
      },
      error: (err: any) => {
        console.log(err);
      }
    });
  }


  addOrUpdateRating(): void {
    if (this.formScore === null) {
      alert('Score is required!');
      return;
    }

    if (this.isEditMode && this.editingRatingId) {
      const updatedRatingPayload = {
        id: this.editingRatingId,
        score: this.formScore,
        comment: this.formComment,
      };

      this.service.updateAppRating(updatedRatingPayload as AppRating).subscribe({
        next: () => {
          this.gaService.event('update_rating', 'user_feedback', `Score: ${this.formScore}`);
          this.refreshData(); 
          this.resetForm();
        },
        error: (err: any) => {
          console.log(err);
          alert(err.error || 'Error updating rating');
        }
      });
    } else {
      const newRatingPayload = {
        score: this.formScore,
        comment: this.formComment
      };

      this.service.addAppRating(newRatingPayload as AppRating).subscribe({
        next: () => {
          this.gaService.event('add_rating', 'user_feedback', `Score: ${this.formScore}`);
          this.refreshData(); 
          this.resetForm();
          this.hasUserRated = true; 
        },
        error: (err: any) => {
          console.log(err);
          alert(err.error || 'Error adding rating');
        }
      });
    }
  }

  refreshData(): void {
    if (this.authService.isAdmin()) {
      this.loadAdminRatings();
    } else {
      this.loadUserRating();
    }
  }

  editRating(rating: AppRating): void {
    this.isEditMode = true;
    this.editingRatingId = rating.id || null;
    this.formScore = rating.score;
    this.formComment = rating.comment || '';
  }

  deleteRating(id: number): void {
    if (confirm('Are you sure you want to delete this rating?')) {
      this.service.deleteAppRating(id).subscribe({
        next: () => {
          this.gaService.event('delete_rating', 'user_feedback', 'User deleted rating');
          this.hasUserRated = false; 
          this.resetForm(); 

          if (this.authService.isAdmin()) {
            if (this.appRatings.length === 1 && this.page > 1) {
              this.page--;
            }
            this.loadAdminRatings();
          } else {
            this.loadUserRating(); 
          }
        },
        error: (err: any) => {
          console.log(err);
          alert('Error deleting rating');
        }
      });
    }
  }

  resetForm(): void {
    this.formScore = null;
    this.formComment = '';
    this.isEditMode = false;
    this.editingRatingId = null;
  }

  nextPage(): void {
    if (!this.authService.isAdmin()) return; 
    const maxPage = Math.ceil(this.totalCount / this.pageSize);
    if (this.page < maxPage) {
      this.page++;
      this.loadAdminRatings();
    }
  }

  prevPage(): void {
    if (!this.authService.isAdmin()) return; 
    if (this.page > 1) {
      this.page--;
      this.loadAdminRatings();
    }
  }
}
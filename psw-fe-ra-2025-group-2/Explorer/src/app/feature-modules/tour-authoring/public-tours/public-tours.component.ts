import { Component, OnInit, Inject, AfterViewInit } from '@angular/core';
import { TourService } from '../../tour-authoring/services/tour.service';
import { PublishedTourPreview } from '../models/published-tour-preview.model';
import { AverageCost } from '../models/tour.model';
import { MatDialog, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { environment } from 'src/env/environment';
import { KeyPointFormComponent } from '../key-point-form/key-point-form.component';
import { TourFiltersDialogComponent } from '../../marketplace/tour-filters-dialog/tour-filters-dialog.component';
import { TourFilterState, TourEnvironmentType, FoodType, AdventureLevel, ActivityType, SuitableFor } from '../../marketplace/model/tour-filter.model';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-public-tours',
  templateUrl: './public-tours.component.html',
  styleUrls: ['./public-tours.component.css']
})
export class PublicToursComponent implements OnInit, AfterViewInit {
  openAddKeyPointDialog(): void {
    this.dialog.open(KeyPointFormComponent, {
      width: '500px',
      maxWidth: '90vw',
      panelClass: 'keypoint-dialog',
      autoFocus: false
    });
  }

  tours: PublishedTourPreview[] = [];
  loading = false;
  errorMessage = '';
  apiRoot = new URL(environment.apiHost).origin;
  user: User | null = null;
  ownedTourIds = new Set<number>();


  isOwned(tourId: number): boolean {
    return this.ownedTourIds.has(tourId);
  }


  private loadOwnedTours(): void {
    if (!this.user || this.user.role !== 'tourist') {
      this.ownedTourIds.clear();
      return;
  }

  this.tourService.getMyTours().subscribe({
    next: (myTours: any[]) => {
      const ids = (myTours ?? [])
        .map(t => t?.id ?? t?.tourId) 
        .filter((x: any) => typeof x === 'number');


      this.ownedTourIds = new Set(ids);
    },
    error: (err) => {
      console.error('Failed to load owned tours', err);
      this.ownedTourIds.clear();
    }
  });
}

  resolveImageUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${this.apiRoot}${url}`;
  }

  // PAGINACIJA
  page = 1;          // 1-based
  pageSize = 6;      // 6 tura po stranici
  totalCount = 0;    // dolazi sa backend-a

  // FILTERS
  filterState: TourFilterState = this.getDefaultFilters();

  // TOOLTIPS
  tooltipsEnabled = true;
  private tooltipsShown = {
    details: false,
    addCart: false
  };

  constructor(
    private tourService: TourService,
    private gaService: GoogleAnalyticsService,
    private dialog: MatDialog,
    private tooltipService: TooltipService,
    private helpService: HelpService,
    private authService: AuthService 
  ) {}

  ngOnInit(): void {
    this.helpService.getHelpSettings().subscribe({
      next: (settings) => {
        this.tooltipsEnabled = settings.showTooltips;
      }
    });

    this.loadTours(1);
  }
  
  ngAfterViewInit(): void {
    this.authService.user$.subscribe((user: User | null) => {
      this.user = user;

      if (this.user?.role !== 'tourist') {
        this.ownedTourIds.clear();
        return;
      }

      this.loadOwnedTours();

      this.helpService.getHelpSettings().subscribe({
        next: (settings) => {
          this.tooltipsEnabled = settings.showTooltips;

          if (!this.tooltipsEnabled) return;

          setTimeout(() => {
            if (this.tours.length > 0 && !this.tooltipsShown.details) {
              this.showTooltip('AVAILABLE_TOURS_DETAILS');
              this.tooltipsShown.details = true;

              setTimeout(() => {
                if (!this.tooltipsShown.addCart) {
                  this.showTooltip('AVAILABLE_TOURS_ADD_CART');
                  this.tooltipsShown.addCart = true;
                }
              }, 9000);
            }
          }, 1500);
        }
      });
    });
  }


  private showTooltip(configKey: string): void {
    if (!this.tooltipsEnabled) return;
    if (this.user?.role !== 'tourist') return;
    
    const config = TOOLTIP_CONFIGS[configKey];
    if (config) {
      this.tooltipService.show(config, this.user?.role);
    }
  }


  loadTours(page: number): void {
    this.loading = true;
    this.errorMessage = '';

    const params: any = {
      page,
      pageSize: this.pageSize
    };

    // Add filters
    if (this.filterState.environmentType !== undefined) {
      params.environmentType = this.filterState.environmentType;
    }
    if (this.filterState.minPrice !== undefined) {
      params.minPrice = this.filterState.minPrice;
    }
    if (this.filterState.maxPrice !== undefined) {
      params.maxPrice = this.filterState.maxPrice;
    }
    if (this.filterState.suitableFor.length > 0) {
      params.suitableFor = this.filterState.suitableFor.join(',');
    }
    if (this.filterState.foodTypes.length > 0) {
      params.foodTypes = this.filterState.foodTypes.join(',');
    }
    if (this.filterState.adventureLevel !== undefined) {
      params.adventureLevel = this.filterState.adventureLevel.toString();
    }
    if (this.filterState.activityTypes.length > 0) {
      params.activityTypes = this.filterState.activityTypes.join(',');
    }

    this.tourService.getPublishedToursWithFilters(params).subscribe({
      next: (res: PagedResults<PublishedTourPreview>) => {
        let tours = res?.results ?? [];

        // Client-side filtering for difficulty and sorting
        if (this.filterState.difficulty.length > 0) {
          tours = tours.filter(t => this.filterState.difficulty.includes(t.difficulty));
        }

        // Apply sorting
        tours = this.applySorting(tours);

        this.tours = tours;
        this.totalCount = res?.totalCount ?? 0;
        this.page = page;

        this.gaService.event(
          'view_marketplace',
          'marketplace',
          `Tours loaded: ${this.tours.length}`
        );

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Error during loading Tours';
        this.loading = false;
      }
    });
  }

  private applySorting(tours: PublishedTourPreview[]): PublishedTourPreview[] {
    return tours.sort((a, b) => {
      switch (this.filterState.sortBy) {
        case 'price-asc':
          return (a.price || 0) - (b.price || 0);
        case 'price-desc':
          return (b.price || 0) - (a.price || 0);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'difficulty-asc':
          return a.difficulty - b.difficulty;
        case 'difficulty-desc':
          return b.difficulty - a.difficulty;
        default:
          return 0;
      }
    });
  }

  openFilters(): void {
    const dialogRef = this.dialog.open(TourFiltersDialogComponent, {
      width: '450px',
      panelClass: 'tour-filters-dialog',
      data: this.filterState
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;
      this.filterState = result;
      this.page = 1;
      this.loadTours(1);
    });
  }

  get activeFiltersCount(): number {
    let count = 0;
    if (this.filterState.difficulty.length > 0) count++;
    if (this.filterState.minPrice !== undefined || this.filterState.maxPrice !== undefined) count++;
    if (this.filterState.sortBy !== 'price-asc') count++;
    if (this.filterState.environmentType !== undefined) count++;
    if (this.filterState.suitableFor.length > 0) count++;
    if (this.filterState.foodTypes.length > 0) count++;
    if (this.filterState.adventureLevel !== undefined) count++;
    if (this.filterState.activityTypes.length > 0) count++;
    return count;
  }

  private getDefaultFilters(): TourFilterState {
    return {
      sortBy: 'price-asc',
      difficulty: [],
      minPrice: undefined,
      maxPrice: undefined,
      environmentType: undefined,
      suitableFor: [],
      foodTypes: [],
      adventureLevel: undefined,
      activityTypes: []
    };
  }

  clearAllFilters(): void {
    this.filterState = this.getDefaultFilters();
    this.loadTours(1);
  }

  get totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.loadTours(p);
  }

  openReviews(tour: PublishedTourPreview): void {
    this.dialog.open(ReviewsDialogComponent, {
      width: '650px',
      maxHeight: '600px',
      data: {
        tourName: tour.name,
        reviews: tour.reviews || []
      }
    });
  }

  formatMinutes(total: number): string {
    if (!total || total <= 0) return '—';
    const h = Math.floor(total / 60);
    const m = total % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${m} min`;
  }

  formatLengthKm(lengthKm?: number): string {
    if (lengthKm === null || lengthKm === undefined) return '—';
    if (lengthKm < 1) return `${Math.round(lengthKm * 1000)} m`;
    return `${lengthKm.toFixed(1)} km`;
  }

  formatAverageCost(ac?: AverageCost): string {
    if (!ac) return '';
    if (ac.currency === 'EUR') return `${ac.totalPerPerson.toFixed(2)} €`;
    // RSD
    return `${Math.round(ac.totalPerPerson)} RSD`;
  }

  getDifficultyLabel(difficulty: number | null | undefined): string {
    switch (difficulty) {
      case 1: return 'Very easy';
      case 2: return 'Easy';
      case 3: return 'Medium';
      case 4: return 'Hard';
      case 5: return 'Very hard';
      default: return 'Unknown';
    }
  }
}

@Component({
  selector: 'xp-reviews-dialog',
  template: `
    <div class="dialog-header">
      <h2>{{ data.tourName }}</h2>
      <span class="reviews-subtitle">Reviews</span>
    </div>

    <mat-dialog-content>
      <div *ngIf="data.reviews.length === 0" class="no-reviews">
        No reviews yet.
      </div>

      <div class="reviews-list" *ngIf="data.reviews.length > 0">
        <div class="review-item" *ngFor="let review of data.reviews">
          <div class="review-header">
            <strong>{{ review.touristName }}</strong>
            <span class="review-rating">{{ review.rating }}/5 ⭐</span>
          </div>
          <p class="review-comment">{{ review.comment }}</p>
        </div>
      </div>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close class="close-btn">Close</button>
    </mat-dialog-actions>
  `,
  styles: [`
    :host { display: block; }

    ::ng-deep .mat-mdc-dialog-container {
      background: #D4C39A !important;
      border-radius: 20px !important;
      padding: 0 !important;
      overflow: hidden !important;
    }

    ::ng-deep .mat-mdc-dialog-container .mdc-dialog__surface {
      background-color: transparent !important;
      box-shadow: none !important;
    }

    .dialog-header {
      background: linear-gradient(135deg, #1F3A2C 0%, #2D5740 100%);
      padding: 1.5rem;
      border-bottom: 3px solid #8B7355;
    }

    .dialog-header h2 {
      margin: 0 0 0.25rem 0;
      color: #E5DDB8;
      font-size: 1.5rem;
      font-weight: 600;
    }

    .reviews-subtitle {
      color: #C5B888;
      font-size: 0.95rem;
      font-weight: 500;
    }

    ::ng-deep mat-dialog-content {
      padding: 1.5rem !important;
      background: #D4C39A !important;
      max-height: 350px !important;
      overflow-y: auto !important;
    }

    .no-reviews {
      padding: 2rem;
      text-align: center;
      background: #E5DDB8;
      border: 1px dashed #C5B888;
      border-radius: 12px;
      color: #1F3A2C;
      font-size: 1rem;
    }

    .reviews-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .review-item {
      background: #E5DDB8;
      border: 2px solid #C5B888;
      border-radius: 12px;
      padding: 1.2rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .review-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .review-header strong {
      color: #1F3A2C;
      font-size: 1rem;
      font-weight: 600;
    }

    .review-rating {
      background: #F5E6D3;
      border: 2px solid #D4C39A;
      border-radius: 999px;
      padding: 0.35rem 0.85rem;
      font-size: 0.85rem;
      font-weight: 700;
      color: #1F3A2C;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    }

    .review-comment {
      margin: 0;
      color: #1F3A2C;
      font-size: 0.92rem;
      line-height: 1.6;
    }

    ::ng-deep mat-dialog-actions,
    ::ng-deep .mat-mdc-dialog-actions {
      padding: 1rem 1.5rem !important;
      background: #D4C39A !important;
      border-top: 2px solid #C5B888 !important;
      margin: 0 !important;
      min-height: 0 !important;
    }

    .close-btn {
      background: #1F3A2C !important;
      color: #E5DDB8 !important;
      border-radius: 8px !important;
      padding: 0.5rem 1.5rem !important;
      font-weight: 500 !important;
      transition: all 0.2s ease !important;
    }

    .close-btn:hover {
      background: #2D5740 !important;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(31, 58, 44, 0.3);
    }
  `]
})
export class ReviewsDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: any) {}
}
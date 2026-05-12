import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { MarketplaceService } from '../../marketplace/marketplace.service';
import { Tour } from '../../tour-authoring/models/tour.model';

@Component({
  selector: 'xp-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit, OnDestroy {
  user: User | null = null;
  tooltipsEnabled = true;

  trendingTours: Tour[] = [];
  trendingLoading = false;
  trendingError = false;
  private toursLoaded = false;

  private destroy$ = new Subject<void>();

  constructor(
    private authService: AuthService,
    private router: Router,
    private tooltipService: TooltipService,
    private helpService: HelpService,
    private marketplaceService: MarketplaceService
  ) {}

  ngOnInit(): void {
    this.helpService.getHelpSettings()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (settings) => {
          this.tooltipsEnabled = settings.showTooltips;
        }
      });

    this.authService.user$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: User | null) => {
        this.user = user;

        if (this.user?.role === 'tourist') {
          this.showTooltip('HOME_EXPLORE');
          if (!this.toursLoaded) {
            this.loadTrendingTours();
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTrendingTours(): void {
    this.toursLoaded = true;
    this.trendingLoading = true;
    this.trendingError = false;

    this.marketplaceService.getTrendingTours()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (tours) => {
          this.trendingTours = tours.slice(0, 5);
          this.trendingLoading = false;
        },
        error: () => {
          this.trendingError = true;
          this.trendingLoading = false;
        }
      });
  }

  private fallbackImages: string[] = [
    'assets/images/river.jpg',
    'assets/images/biciklisticka.jpg',
    'assets/images/drina.jpg',
    'assets/images/monastery.jpg',
    'assets/images/off-road.jpg'
  ];

  getFallbackImage(index: number): string {
    return this.fallbackImages[index % this.fallbackImages.length];
  }

  private showTooltip(configKey: string): void {
    if (!this.tooltipsEnabled) return;

    const config = TOOLTIP_CONFIGS[configKey];
    if (config) {
      this.tooltipService.show(config, this.user?.role);
    }
  }
}

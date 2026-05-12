import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TourService } from '../services/tour.service';
import { Tour } from '../models/tour.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { TourEquipmentItem } from '../models/tour-equipment-item.model';
import { KeyPointEncounterStatistics } from '../models/tour-statistics.model';
import { environment } from 'src/env/environment';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tour-details',
  templateUrl: './tour-details.component.html',
  styleUrls: ['./tour-details.component.css']
})
export class TourDetailsComponent implements OnInit {
  tour?: Tour;
  equipment: TourEquipmentItem[] = [];
  equipmentLoading = false;
  apiRoot = new URL(environment.apiHost).origin;
  displayCurrency: 'EUR' | 'RSD' = 'EUR';
  // Static fallback exchange rate: 1 EUR = 117.5 RSD 
  exchangeRate = 117.5;

  selectedTab = 0;
  statistics?: KeyPointEncounterStatistics;
  statisticsLoading = false;

  resolveImageUrl(url?: string | null): string | null {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return `${this.apiRoot}${url}`;
  }

  constructor(
    private route: ActivatedRoute,
    private tourService: TourService,
    private authService: AuthService,
    public router: Router,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      const tourId = +id;
      this.tourService.getTour(+id).subscribe({
        next: t => {
          this.gaService.event('view_tour_details', 'content_view', t.name);
          this.tour = t;
          this.loadEquipmentForTour(tourId);
        },
        error: () => {
          alert("I can't load the tour.");
          this.router.navigate(['/author/tours']);
        }
      });
    }
  }

  private loadEquipmentForTour(tourId: number): void {
    this.equipmentLoading = true;

    this.tourService.getEquipmentForTour(tourId).subscribe({
      next: items => {
        this.equipment = items || [];
        this.equipmentLoading = false;
      },
      error: err => {
        console.error('Error loading equipment for tour:', err);
        this.equipmentLoading = false;
      }
    });
  }

  get requiredEquipment(): TourEquipmentItem[] {
    return this.equipment.filter(e => e.isRequiredForTour);
  }

  formatRsd(value?: number) {
    if (value == null) return '—';
    return new Intl.NumberFormat('sr-RS').format(value) + ' RSD';
  }

  convertToEur(value: number, fromCurrency: string): number {
    if (!value) return 0;
    if (!fromCurrency) fromCurrency = 'RSD';
    if (fromCurrency.toUpperCase() === 'EUR') return value;
    // assume RSD -> EUR
    return value / this.exchangeRate;
  }

  convertToRsd(value: number, fromCurrency: string): number {
    if (!value) return 0;
    if (!fromCurrency) fromCurrency = 'RSD';
    if (fromCurrency.toUpperCase() === 'RSD') return value;
    // assume EUR -> RSD
    return value * this.exchangeRate;
  }

  formatCurrencyValue(value?: number): string {
    if (value == null) return '—';
    if (!this.tour || !this.tour.averageCost) return '—';
    const from = (this.tour.averageCost.currency || 'RSD').toUpperCase();
    let v = value;
    if (this.displayCurrency === 'EUR') {
      v = this.convertToEur(value, from);
      return new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(v) + ' €';
    } else {
      v = this.convertToRsd(value, from);
      return new Intl.NumberFormat('sr-RS').format(v) + ' RSD';
    }
  }
 
  onTabChange(index: number): void {
    this.selectedTab = index;
    
    if (index === 1 && !this.statistics && this.tour?.id) {
      this.loadStatistics(this.tour.id);
}
  }

  private loadStatistics(tourId: number): void {
    this.statisticsLoading = true;
    
    this.tourService.getKeyPointEncounterStatistics(tourId).subscribe({
      next: stats => {
        this.statistics = stats;
        this.statisticsLoading = false;
      },
      error: err => {
        console.error('Error loading statistics:', err);
        this.statisticsLoading = false;
        alert('Failed to load statistics. Please try again.');
      }
    });
  }
}
import { Component, ViewChild, OnDestroy, AfterViewInit } from '@angular/core';
import { MapComponent, MapPoint } from 'src/app/shared/map/map.component';
import { MarketplaceService } from '../marketplace.service';
import { PageEvent } from '@angular/material/paginator';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { MatDialog } from '@angular/material/dialog';
import { TourFiltersDialogComponent } from '../tour-filters-dialog/tour-filters-dialog.component';
import { TourFilterDto, TourFilterState } from '../model/tour-filter.model';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { AuthService } from '../../../infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-tour-search',
  templateUrl: './tour-search.component.html',
  styleUrls: ['./tour-search.component.css']
})
export class TourSearchComponent implements OnDestroy, AfterViewInit{

  @ViewChild(MapComponent) map!:MapComponent;

  loading = false;
  error: string | null= null;
  user: User | null = null;
  
  centerLat: number = 45.2396;
  centerLng: number = 19.8227;
  zoom: number = 13;
  
  selectedLat: number | null =null;
  selectedLng: number | null =null;
  selectedTourId: number | null = null;

  cityQuery: string = '';
  mapPoints: MapPoint[] = [];
  tours: any[] = [];
  totalCount = 0;
  rangeKm: number = 100;

  selectedTourDetails: any | null = null;
  searchExecuted = false;
  mapPointRequired = false;
  filterState: TourFilterState = this.getDefaultFilters();
  distanceError: string | null = null;

  displayedColumns: string[] = ['name','description', 'difficulty', 'price'];

  page = 1;
  pageSize = 4;

  
  tooltipsEnabled = true;
  private tooltipsShown = {
    location: false,
    filters: false,
    results: false
  };

  constructor(private marketplaceService: MarketplaceService,
               private dialog: MatDialog,
              private gaService: GoogleAnalyticsService,
              private tooltipService: TooltipService,
              private helpService: HelpService,
              private authService: AuthService 
  ) {}

  ngAfterViewInit(): void {
    this.authService.user$.subscribe((user: User | null) => {
      this.user = user;

      if (this.user?.role !== 'tourist') return;

      this.helpService.getHelpSettings().subscribe({
        next: (settings) => {
          this.tooltipsEnabled = settings.showTooltips;

          if (this.tooltipsEnabled && !this.tooltipsShown.location) {
            setTimeout(() => {
              this.showTooltip('TOUR_SEARCH_LOCATION');
              this.tooltipsShown.location = true;
            }, 800);
          }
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

  onMapClick(e: { lat:number; lng: number}) : void{
    this.mapPointRequired = false;

    this.selectedLat = e.lat;
    this.selectedLng = e.lng;

    this.page = 1;

     if (this.map) {
      this.map.resetMarkers();   
    }

    this.mapPoints = [
      { lat: e.lat, lng: e.lng, popupText: 'Selected location'}
    ];

      this.searchTours();
  }

  refresh(){}

 
 searchTours() {
  if (!this.validateDistance()) {
    return;
  }

  if (this.selectedLat === null || this.selectedLng === null) {
    this.mapPointRequired = true;
    return;
  }

  this.mapPointRequired = false;
  this.loading = true;
  this.error = null;
  this.searchExecuted = true;

  this.marketplaceService.getToursByRange(
    this.selectedLat,
    this.selectedLng,
    this.rangeKm,
    this.page,
    this.pageSize
  ).subscribe({
    next: (result) => {
      
      let tours = result.results as any[];

      // Apply client-side filtering for difficulty
      if (this.filterState.difficulty.length > 0) {
        tours = tours.filter(t => this.filterState.difficulty.includes(t.difficulty));
      }

      // Price filtering
      if (this.filterState.minPrice !== undefined) {
        tours = tours.filter(t => t.price >= this.filterState.minPrice!);
      }
      if (this.filterState.maxPrice !== undefined) {
        tours = tours.filter(t => t.price <= this.filterState.maxPrice!);
      }

      // Environment Type filtering
      if (this.filterState.environmentType !== undefined) {
        tours = tours.filter(t => t.environmentType === this.filterState.environmentType);
      }

      // Adventure Level filtering
      if (this.filterState.adventureLevel !== undefined) {
        tours = tours.filter(t => t.adventureLevel === this.filterState.adventureLevel);
      }

      // Suitable For filtering
      if (this.filterState.suitableFor.length > 0) {
        tours = tours.filter(t => 
          t.suitableFor && this.filterState.suitableFor.some(sf => t.suitableFor.includes(sf))
        );
      }

      // Food Types filtering
      if (this.filterState.foodTypes.length > 0) {
        tours = tours.filter(t => 
          t.foodTypes && this.filterState.foodTypes.some(ft => t.foodTypes.includes(ft))
        );
      }

      // Activity Types filtering
      if (this.filterState.activityTypes.length > 0) {
        tours = tours.filter(t => 
          t.activityTypes && this.filterState.activityTypes.some(at => t.activityTypes.includes(at))
        );
      }

      // Apply client-side sorting
      tours = tours.sort((a, b) => {
        switch (this.filterState.sortBy) {
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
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

      this.tours = tours;
      // If client-side filters were applied (difficulty, price, environment, etc.),
      // the server `totalCount` reflects the unfiltered set. Adjust totalCount
      // so pagination doesn't show stale pages.
      const clientFiltered = (
        this.filterState.difficulty.length > 0 ||
        this.filterState.minPrice !== undefined ||
        this.filterState.maxPrice !== undefined ||
        this.filterState.environmentType !== undefined ||
        this.filterState.adventureLevel !== undefined ||
        this.filterState.suitableFor.length > 0 ||
        this.filterState.foodTypes.length > 0 ||
        this.filterState.activityTypes.length > 0
      );

      if (clientFiltered) {
        const displayedOnPage = tours.length;
        this.totalCount = (this.page - 1) * this.pageSize + displayedOnPage;
      } else {
        this.totalCount = result.totalCount;
      }

      // If current page is empty after filtering, and we're beyond page 1,
      // reset to page 1 to show results (prevents empty pages).
      if (this.tours.length === 0 && this.page > 1) {
        this.page = 1;
        this.searchTours();
        return;
      }


            
      this.updateMapWithTours();
      this.loading = false;
      this.gaService.event(
          'search_tours', 
          'search', 
          `Range: ${this.rangeKm}km | Found: ${this.totalCount}`
      );

      if (tours.length > 0 && !this.tooltipsShown.results) {
          setTimeout(() => {
            this.showTooltip('TOUR_RESULT_DETAILS');
            this.tooltipsShown.results = true;
          }, 1000);
      }
    },
    error: () => {
      this.error = 'Failed to load tours';
      this.loading = false;
    }
  });
}

private validateDistance(): boolean {
  if (this.rangeKm <= 0) {
    this.rangeKm = 0;
    return false;
  }

  this.distanceError = null;
  return true;
}



private updateMapWithTours(): void {
  const newPoints: MapPoint[] = [];

  if (this.selectedLat !== null && this.selectedLng !== null) {
    newPoints.push({
      lat: this.selectedLat,
      lng: this.selectedLng,
      popupText: 'Selected location',
      markerType: 'selected'
    });
  }

  this.tours.forEach(tour => {
    if (!tour.keyPoints || tour.keyPoints.length === 0) return;

    const firstPoint = tour.keyPoints[0];

    newPoints.push({
      id: tour.id,
      lat: firstPoint.latitude,
      lng: firstPoint.longitude,
      label: tour.name,
      markerType: 'tour'
    });
  });  

  this.mapPoints = newPoints;
}

searchCity() {
  if (!this.cityQuery || this.cityQuery.trim().length < 2) return;

  fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=5&addressdetails=1&q=${encodeURIComponent(this.cityQuery)}`
  )
    .then(res => res.json())
    .then(data => {
      if (!data || data.length === 0) return;

      const result = data.find((r: any) =>
        r.type === 'city' ||
        r.type === 'town' ||
        r.class === 'boundary'
      ) || data[0];

      const lat = parseFloat(result.lat);
      const lng = parseFloat(result.lon);

      this.selectedLat = lat;
      this.selectedLng = lng;

      this.mapPoints = [{
        lat,
        lng,
        label: this.cityQuery,
        markerType: 'selected'
      }];

      this.searchTours();

      // umeren zoom, stabilan
      this.map.setView(lat, lng, 10);
    });
}


  onMarkerClicked(point: MapPoint): void {
    if (!point.id) return;

    this.selectedTourId = point.id;
  }

  onTourRowClicked(tour: any): void {
    this.selectedTourId = tour.id;

    if (!tour.keyPoints || tour.keyPoints.length === 0) return;

    const firstPoint = tour.keyPoints[0];

    // pomeri mapu na pin
    this.centerLat = firstPoint.latitude;
    this.centerLng = firstPoint.longitude;

    this.marketplaceService.getTourById(tour.id).subscribe(full => {
      this.selectedTourDetails = full;
    });

  }


  onPageChange(event: PageEvent) {
    this.page = event.pageIndex + 1; 
    this.pageSize = event.pageSize;

    this.searchTours();  
  }

 openFilters(): void {
    if (!this.tooltipsShown.filters) {
      this.showTooltip('TOUR_SEARCH_FILTERS');
      this.tooltipsShown.filters = true;
    }

    const dialogRef = this.dialog.open(TourFiltersDialogComponent, {
      width: '450px',
      panelClass: 'tour-filters-dialog', // OVO JE KLJUČ
      data: this.filterState
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;

      this.filterState = result;
      this.page = 1;
      this.searchTours();
    });
  }


  get activeFiltersCount(): number {
    let count = 0;

    if (this.filterState.difficulty.length > 0) count++;

    if (
      this.filterState.minPrice !== undefined ||
      this.filterState.maxPrice !== undefined
    ) {
      count++;
    }
    if (this.filterState.sortBy !== 'price-asc') {
      count++;
    }
    
    if (this.filterState.environmentType !== undefined) count++;
    if (this.filterState.suitableFor.length > 0) count++;
    if (this.filterState.foodTypes.length > 0) count++;
    if (this.filterState.adventureLevel !== undefined) count++;
    if (this.filterState.activityTypes.length > 0) count++;

    return count;
  }

  ngOnDestroy(): void {
    this.filterState = this.getDefaultFilters();
  }

  private getDefaultFilters(): TourFilterState {
    return {
      sortBy: 'price-asc',
      difficulty: [] as number[],
      minPrice: undefined,
      maxPrice: undefined,
      environmentType: undefined,
      suitableFor: [],
      foodTypes: [],
      adventureLevel: undefined,
      activityTypes: []
    };
  }

  // Helper methods for filter labels
  getEnvironmentTypeLabel(value: number): string {
    const labels: { [key: number]: string } = {
      1: 'Urban',
      2: 'Nature',
      3: 'Mixed'
    };
    return labels[value] || 'Unknown';
  }

  getAdventureLevelLabel(value: number): string {
    const labels: { [key: number]: string } = {
      1: 'Low',
      2: 'Medium',
      3: 'High'
    };
    return labels[value] || 'Unknown';
  }

  getDifficultyLabel(difficulty: number): string {
    switch (difficulty) {
      case 1: return 'Very Easy';
      case 2: return 'Easy';
      case 3: return 'Medium';
      case 4: return 'Hard';
      case 5: return 'Very Hard';
      default: return 'Unknown';
    }
  }

  // Clear individual filters
  clearEnvironmentType(): void {
    this.filterState.environmentType = undefined;
    this.page = 1;
    this.searchTours();
  }

  clearAdventureLevel(): void {
    this.filterState.adventureLevel = undefined;
    this.page = 1;
    this.searchTours();
  }

  clearDifficulty(): void {
    this.filterState.difficulty = [];
    this.page = 1;
    this.searchTours();
  }

  clearPrice(): void {
    this.filterState.minPrice = undefined;
    this.filterState.maxPrice = undefined;
    this.page = 1;
    this.searchTours();
  }

  clearSuitableFor(): void {
    this.filterState.suitableFor = [];
    this.page = 1;
    this.searchTours();
  }

  clearFoodTypes(): void {
    this.filterState.foodTypes = [];
    this.page = 1;
    this.searchTours();
  }

  clearActivityTypes(): void {
    this.filterState.activityTypes = [];
    this.page = 1;
    this.searchTours();
  }

  clearAllFilters(): void {
    this.filterState = this.getDefaultFilters();
    this.page = 1;
    this.searchTours();
  }


  formatMinutes(totalMinutes: number | undefined | null): string {
    const m = totalMinutes ?? 0;
    const h = Math.floor(m / 60);
    const rest = m % 60;
    if (h <= 0) return `${rest} min`;
    return rest === 0 ? `${h} h` : `${h} h ${rest} min`;
  }

  formatLengthKm(lengthKm: number | undefined | null): string {
    const km = Number(lengthKm ?? 0);
    if (!Number.isFinite(km)) return '0 km';
    // ako ti length dolazi u metrima, ovde bi se delilo sa 1000 — ali po nazivu je već km
    return `${km.toFixed(km < 10 ? 1 : 0)} km`;
  }


}

import { Component, OnInit } from "@angular/core";
import { Tour, TourStatus } from "../models/tour.model";
import { TourService } from "../services/tour.service";
import { Router } from "@angular/router";
import { MatSnackBar } from "@angular/material/snack-bar";
import { environment } from 'src/env/environment';
import { TourStatistics, OverallStatistics, TourStatisticsResponse } from '../models/tour-statistics.model';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
    selector: 'xp-tour-list',
    templateUrl: './tour-list.component.html',
    styleUrls: ['./tour-list.component.css']
})
export class TourListComponent implements OnInit{
    tours: Tour[] = [];
    public TourStatus = TourStatus;

    // Statistics
    showStatistics = false;
    tourStatistics: TourStatistics[] = [];
    filteredStatistics: TourStatistics[] = [];
    overallStatistics: OverallStatistics | null = null;
    selectedTourStats: TourStatistics | null = null;
    statisticsLoading = false;
    statisticsError = false;
    searchQuery = '';
    sortColumn: keyof TourStatistics = 'tourName';
    sortDirection: 'asc' | 'desc' = 'asc';

    apiRoot = new URL(environment.apiHost).origin;

    resolveImageUrl(url?: string | null): string | null {
        if (!url) return null;
        if (url.startsWith('http')) return url;
        return `${this.apiRoot}${url}`;
    }

    constructor(
      private tourService: TourService,
      private router: Router,
      private snackBar: MatSnackBar,
      private gaService: GoogleAnalyticsService
    ){}

    ngOnInit(): void {
        this.load();
    }

    load(): void{
        this.tourService.getTours().subscribe({
            next: res => {
                this.tours = res.map(t => ({
                    ...t,
                    status: typeof t.status === 'string' ? TourStatus[t.status as keyof typeof TourStatus] : t.status
                }));
            },
            error: _ => this.tours = []
        });
    }

    onCreate(): void {
        this.router.navigate([`/author/tours/new`]);
    }

   onEdit(t: Tour): void {
    if (t.status === TourStatus.Archived) {
        this.snackBar.open(
            'Cannot edit archived tour. Please reactivate it first.',
            'OK',
            { duration: 3000 }
        );
        return;
    }

    this.router.navigate([`/author/tours/${t.id}/edit`]);
}
    onView(t: Tour): void {
        this.router.navigate([`/author/tours/${t.id}`]);
    }

    onDelete(t: Tour): void{
        if(t.status !== TourStatus.Draft){
            alert('You can only delete tour in draft status.');
            return;
        }

        const confirmed = window.confirm(`Are you sure you want to delete the tour "${t.name}"?`);
        if(!confirmed) return;

        this.tourService.deleteTour(t.id || 0).subscribe({
            next: () => {
                this.gaService.event('delete_tour', 'authoring', t.name);
                this.load();
                alert('Tour deleted.');
            },
            error: () => alert('Delete failed.')
        });
    }

    onPublish(t: Tour): void {
  if (t.status !== TourStatus.Draft) {
    alert('Only draft tours can be published.');
    return;
  }

  if (!t.id) {
    alert('Invalid tour id.');
    return;
  }

  this.tourService.publishTour(t.id).subscribe({
    next: () => {
      this.gaService.event('publish_tour', 'authoring', `ID: ${t.id}`);
      alert('Tour published.');
      this.load();
    },
    error: (err) => {
      console.error('Publish failed', err);

      let message = 'Publish failed.';

      if (err?.error) {
        if (typeof err.error === 'string') {
          message = err.error;
        } else if (typeof err.error === 'object') {
          message = err.error.message || err.error.detail || message;
        }
      } else if (err?.message) {
        message = err.message;
      }

      alert(message);
    }
  });
}

onArchive(tour: Tour): void {
  this.tourService.archiveTour(tour.id!).subscribe({
    next: () => {
      this.gaService.event('archive_tour', 'authoring', `ID: ${tour.id}`);
      this.snackBar.open('Tura je uspešno arhivirana.', 'OK', { duration: 3000 });
      this.load();
    },
    error: (err) => {
      console.error('Archive error:', err);
      const msg = err.error?.message || 'Greška prilikom arhiviranja ture.';
      this.snackBar.open(msg, 'OK', { duration: 3000 });
    }
  });
}

onReactivate(tour: Tour): void {
  this.tourService.reactivateTour(tour.id!).subscribe({
    next: () => {
      this.gaService.event('reactivate_tour', 'authoring', `ID: ${tour.id}`);
      this.snackBar.open('Tura je uspešno ponovo aktivirana.', 'OK', { duration: 3000 });
      this.load();
    },
    error: (err) => {
      console.error('Reactivate error:', err);
      const msg = err.error?.message || 'Greška prilikom reaktivacije ture.';
      this.snackBar.open(msg, 'OK', { duration: 3000 });
    }
  });
}

    // Statistics Methods
    toggleStatistics(): void {
        this.showStatistics = !this.showStatistics;
        if (this.showStatistics && this.tourStatistics.length === 0) {
            this.loadStatistics();
        }
    }

    loadStatistics(): void {
        this.statisticsLoading = true;
        this.statisticsError = false;
        this.selectedTourStats = null;

        this.tourService.getTourStatistics().subscribe({
            next: (res: TourStatisticsResponse) => {
                this.tourStatistics = res.tourStatistics || [];
                this.filteredStatistics = [...this.tourStatistics];
                this.overallStatistics = res.overallStatistics;
                this.statisticsLoading = false;
                this.applySorting();
            },
            error: (err) => {
                console.error('Failed to load statistics', err);
                this.statisticsError = true;
                this.statisticsLoading = false;
            }
        });
    }

    onSearchChange(): void {
        if (!this.searchQuery.trim()) {
            this.filteredStatistics = [...this.tourStatistics];
        } else {
            const query = this.searchQuery.toLowerCase().trim();
            this.filteredStatistics = this.tourStatistics.filter(s =>
                s.tourName.toLowerCase().includes(query)
            );
        }
        this.applySorting();
    }

    sortBy(column: keyof TourStatistics): void {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }
        this.applySorting();
    }

    applySorting(): void {
        this.filteredStatistics.sort((a, b) => {
            const aVal = a[this.sortColumn];
            const bVal = b[this.sortColumn];

            if (typeof aVal === 'string' && typeof bVal === 'string') {
                return this.sortDirection === 'asc'
                    ? aVal.localeCompare(bVal)
                    : bVal.localeCompare(aVal);
            }

            const aNum = Number(aVal) || 0;
            const bNum = Number(bVal) || 0;
            return this.sortDirection === 'asc' ? aNum - bNum : bNum - aNum;
        });
    }

    selectTourStats(stats: TourStatistics): void {
        this.selectedTourStats = stats;
    }

    closeTourDetail(): void {
        this.selectedTourStats = null;
    }

    // Helper methods for visualization
    getCompletionRanges(stats: TourStatistics | OverallStatistics): { label: string; count: number; percentage: number; color: string }[] {
        const total = stats.range0To25 + stats.range26To50 + stats.range51To75 + stats.range76To100;
        if (total === 0) return [];

        return [
            { label: '0-25%', count: stats.range0To25, percentage: (stats.range0To25 / total) * 100, color: '#C85A54' },
            { label: '26-50%', count: stats.range26To50, percentage: (stats.range26To50 / total) * 100, color: '#E67E22' },
            { label: '51-75%', count: stats.range51To75, percentage: (stats.range51To75 / total) * 100, color: '#F1C40F' },
            { label: '76-100%', count: stats.range76To100, percentage: (stats.range76To100 / total) * 100, color: '#7DB89A' }
        ];
    }

    getTotalStarted(stats: TourStatistics | OverallStatistics): number {
        return stats.range0To25 + stats.range26To50 + stats.range51To75 + stats.range76To100;
    }

    getDonutGradient(stats: TourStatistics | OverallStatistics): string {
        const ranges = this.getCompletionRanges(stats);
        if (ranges.length === 0) return 'conic-gradient(#E5DDB8 0% 100%)';

        let gradient = 'conic-gradient(';
        let cumulative = 0;

        ranges.forEach((range, index) => {
            const start = cumulative;
            cumulative += range.percentage;
            gradient += `${range.color} ${start}% ${cumulative}%`;
            if (index < ranges.length - 1) gradient += ', ';
        });

        gradient += ')';
        return gradient;
    }

    getStartedPercentage(stats: TourStatistics): number {
        if (stats.totalPurchases === 0) return 0;
        return (stats.startedCount / stats.totalPurchases) * 100;
    }

    getOverallStartedPercentage(): number {
        if (!this.overallStatistics || this.overallStatistics.totalPurchases === 0) return 0;
        return (this.overallStatistics.totalStarted / this.overallStatistics.totalPurchases) * 100;
    }
}

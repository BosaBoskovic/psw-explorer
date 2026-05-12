import { Component, OnInit } from '@angular/core';
import { PaymentRecordService, PaymentRecordDto } from '../payment-record.service';
import { TourService } from 'src/app/feature-modules/tour-authoring/services/tour.service';
import { BundleService } from '../../marketplace/bundle.service';


@Component({
  selector: 'app-purchase-history',
  templateUrl: './purchase-history.component.html',
  styleUrls: ['./purchase-history.component.css']
})
export class PurchaseHistoryComponent implements OnInit {

  records: PaymentRecordDto[] = [];
  loading = false;
  errorMessage = '';

  // mapa: tourId -> tourName
  tourNames: { [tourId: number]: string } = {};
  // mapa: bundleId -> bundleName
  bundleNames: { [bundleId: number]: string } = {};

  constructor(
    private paymentRecordService: PaymentRecordService,
    private tourService: TourService,
    private bundleService: BundleService
  ) {}

  ngOnInit(): void {
    this.loadPurchaseHistory();
  }

  loadPurchaseHistory(): void {
    this.loading = true;
    this.errorMessage = '';

    this.paymentRecordService.getMine().subscribe({
      next: (data) => {
        this.records = data;
        this.loading = false;

          for (const record of this.records) {  
         if (record.tourId != null) {
            this.loadTourName(record.tourId);
          }

          if ((record as any).bundleId != null) {
            this.loadBundleName((record as any).bundleId);
          }
        }

      },
      error: () => {
        this.errorMessage = 'Failed to load purchase history.';
        this.loading = false;
      }
    });
  }

  private loadTourName(tourId: number): void {
    // ako je već učitano, ne zovi ponovo
    if (this.tourNames[tourId]) return;

    this.tourService.getTourPublic(tourId).subscribe({
      next: (tour) => {
        this.tourNames[tourId] = tour.name;
      },
      error: () => {
        // fallback ako nešto pođe po zlu
        this.tourNames[tourId] = `Tour #${tourId}`;
      }
    });
  }

   private loadBundleName(bundleId: number): void {
    if (this.bundleNames[bundleId]) return;

    this.bundleService.getById(bundleId).subscribe({
      next: (bundle) => this.bundleNames[bundleId] = bundle.name,
      error: () => this.bundleNames[bundleId] = `Bundle #${bundleId}`
    });
  }

  displayName(record: any): string {
  if (record.bundleId != null) {
    return this.bundleNames[record.bundleId] ?? `Bundle #${record.bundleId}`;
  }

  if (record.tourId != null) {
    return this.tourNames[record.tourId] ?? `Tour #${record.tourId}`;
  }

  return 'Purchase';
}


}

import { Component, OnInit } from '@angular/core';
import { BundleService } from '../bundle.service';
import { Bundle } from '../model/bundle.model';

import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';

import { TourService } from '../../tour-authoring/services/tour.service'; 
import { Tour } from '../../tour-authoring/models/tour.model';   
import { BundleViewDialogComponent } from '../bundle-view-dialog/bundle-view-dialog.component';

@Component({
  selector: 'xp-tour-bundle-list',
  templateUrl: './tour-bundle-list.component.html',
  styleUrls: ['./tour-bundle-list.component.css']
})
export class TourBundleListComponent implements OnInit {

  bundles: Bundle[] = [];
  loading = true;

  bundleTours = new Map<number, Tour[]>();

  constructor(private bundleService: BundleService, private tourService: TourService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.bundleService.getPublished().subscribe({
      next: (bundles) => {
        this.bundles = bundles;
        this.loading = false;

          bundles.forEach(b => {
          if (!b.tourIds?.length) {
            this.bundleTours.set(b.id, []);
            return;
          } 
        forkJoin(
            b.tourIds.map(id =>
              this.tourService.getTourPublic(id).pipe(
                
                catchError(() => of(null as any))
              )
            )
          ).subscribe(tours => {
            this.bundleTours.set(
              b.id,
              tours.filter(t => !!t) 
            );
          });
        });
      },
      error: () => {
        this.loading = false;
      }

    });
  }

  viewBundle(bundle: any): void {
  this.dialog.open(BundleViewDialogComponent, {
    width: '640px',
    panelClass: 'bundle-dialog-panel',
    autoFocus: false,
    data: { bundleId: bundle.id }
  });
}



  getSavings(b: Bundle): number {
    const total = (b as any).totalToursPrice ?? 0;
    return Math.max(0, total - (b.price ?? 0));
  }
}

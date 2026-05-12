import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { BundleService } from '../services/bundles.service';
import { Bundle, BundleStatus } from '../models/bundles.model';
import { BundleViewDialogComponent } from './bundle-view-dialog/bundle-view-dialog.component';

@Component({
  selector: 'xp-bundle-list',
  templateUrl: './bundles-list.component.html',
  styleUrls: ['./bundles-list.component.css']
})
export class BundleListComponent implements OnInit {
  bundles: Bundle[] = [];
  loading = false;
  errorMessage = '';

  // Enum za HTML template
  BundleStatus = BundleStatus;

  constructor(
    private bundleService: BundleService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadBundles();
  }

  loadBundles(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bundleService.getMyBundles().subscribe({
      next: (bundles) => {
        this.bundles = bundles;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading bundles:', err);
        this.errorMessage = 'Failed to load bundles';
        this.loading = false;
      }
    });
  }

  createBundle(): void {
    this.router.navigate(['/author/bundles/new']);
  }

  editBundle(id: number): void {
    this.router.navigate(['/author/bundles', id, 'edit']);
  }

  viewBundle(bundle: Bundle): void {
    this.dialog.open(BundleViewDialogComponent, {
      width: '600px',
      maxHeight: '80vh',
      data: { bundle: bundle },
      panelClass: 'bundle-view-dialog'
    });
  }

  deleteBundle(bundle: Bundle): void {
    if (!this.isDraft(bundle.status)) {
      alert('Only draft bundles can be deleted!');
      return;
    }

    if (!confirm(`Are you sure you want to delete "${bundle.name}"?`)) {
      return;
    }

    this.bundleService.delete(bundle.id).subscribe({
      next: () => {
        this.bundles = this.bundles.filter(b => b.id !== bundle.id);
      },
      error: (err) => {
        console.error('Error deleting bundle:', err);
        alert('Failed to delete bundle');
      }
    });
  }

  publishBundle(bundle: Bundle): void {
    console.log('Publish clicked, bundle:', bundle);
    console.log('Bundle status:', bundle.status, 'Type:', typeof bundle.status);
    console.log('isDraft:', this.isDraft(bundle.status), 'isArchived:', this.isArchived(bundle.status));

    if (!this.isDraft(bundle.status) && !this.isArchived(bundle.status)) {
      alert('Only draft or archived bundles can be published!');
      return;
    }

    if (!confirm(`Publish bundle "${bundle.name}"?`)) {
      return;
    }

    console.log('Calling publish API for bundle id:', bundle.id);
    this.bundleService.publish(bundle.id).subscribe({
      next: (updated) => {
        console.log('Publish success, updated bundle:', updated);
        this.loadBundles(); // Reload all bundles
        alert('Bundle published successfully!');
      },
      error: (err) => {
        console.error('Error publishing bundle:', err);
        alert('Failed to publish bundle: ' + (err.error?.message || err.message || JSON.stringify(err)));
      }
    });
  }

  archiveBundle(bundle: Bundle): void {
    console.log('Archive clicked, bundle:', bundle);
    console.log('Bundle status:', bundle.status, 'Type:', typeof bundle.status);
    console.log('isPublished result:', this.isPublished(bundle.status));
    
    if (!this.isPublished(bundle.status)) {
      alert('Only published bundles can be archived! Current status: ' + bundle.status);
      return;
    }

    if (!confirm(`Archive bundle "${bundle.name}"?`)) {
      return;
    }

    console.log('Calling archive API for bundle id:', bundle.id);
    this.bundleService.archive(bundle.id).subscribe({
      next: (updated) => {
        console.log('Archive success, updated bundle:', updated);
        this.loadBundles(); // Reload all bundles
        alert('Bundle archived successfully!');
      },
      error: (err) => {
        console.error('Error archiving bundle:', err);
        alert('Failed to archive bundle: ' + (err.error?.message || err.message || JSON.stringify(err)));
      }
    });
  }

  getStatusLabel(status: BundleStatus): string {
    // Handle both numeric and string status values
    const s = status as any;
    if (s === BundleStatus.Draft || s === 0 || s === 'Draft') {
      return 'Draft';
    }
    if (s === BundleStatus.Published || s === 1 || s === 'Published') {
      return 'Published';
    }
    if (s === BundleStatus.Archived || s === 2 || s === 'Archived') {
      return 'Archived';
    }
    return 'Unknown';
  }

  getStatusClass(status: BundleStatus): string {
    // Handle both numeric and string status values
    const s = status as any;
    if (s === BundleStatus.Draft || s === 0 || s === 'Draft') {
      return 'status-draft';
    }
    if (s === BundleStatus.Published || s === 1 || s === 'Published') {
      return 'status-published';
    }
    if (s === BundleStatus.Archived || s === 2 || s === 'Archived') {
      return 'status-archived';
    }
    return '';
  }

  calculateSavings(bundle: Bundle): number {
    return bundle.totalToursPrice - bundle.price;
  }

  getSavingsPercentage(bundle: Bundle): number {
    if (bundle.totalToursPrice === 0) return 0;
    return (this.calculateSavings(bundle) / bundle.totalToursPrice) * 100;
  }

  isDraft(status: BundleStatus): boolean {
    const s = status as any;
    return s === BundleStatus.Draft || s === 0 || s === 'Draft';
  }

  isPublished(status: BundleStatus): boolean {
    const s = status as any;
    return s === BundleStatus.Published || s === 1 || s === 'Published';
  }

  isArchived(status: BundleStatus): boolean {
    const s = status as any;
    return s === BundleStatus.Archived || s === 2 || s === 'Archived';
  }
}
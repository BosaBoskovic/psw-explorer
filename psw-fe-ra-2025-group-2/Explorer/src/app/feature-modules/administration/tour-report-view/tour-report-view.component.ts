import { Component, OnInit } from '@angular/core';
import { TourReportAdministrationService } from '../tour-report-administration.service';
import { TourReport } from '../../tour-execution/model/tour-report.model';

@Component({
  selector: 'xp-tour-report-administration',
  templateUrl: './tour-report-view.component.html',
  styleUrls: ['./tour-report-view.component.css']
})
export class TourReportViewComponent implements OnInit {
  reports: TourReport[] = [];

  constructor(private service: TourReportAdministrationService) {}

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.service.getPendingReports().subscribe({
      next: (result) => {
        this.reports = result;
      }
    });
  }

  acceptReport(id: number): void {
    if(confirm('Are you sure you want to accept this report? This will block the tour author.')) {
      this.service.acceptReport(id).subscribe({
        next: () => {
          this.removeReportFromList(id);
        }
      });
    }
  }

  rejectReport(id: number): void {
    this.service.rejectReport(id).subscribe({
      next: () => {
        this.removeReportFromList(id);
      }
    });
  }

  private removeReportFromList(id: number): void {
    this.reports = this.reports.filter(r => r.id !== id);
  }
}
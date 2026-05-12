import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatDialog } from '@angular/material/dialog';
import { DayEntryDto, ScheduleEntryDto, PartialTourInfoDto } from '../model/planner.model';
import { ScheduleFormDialogComponent } from './schedule-form-dialog.component';
import { PlannerService } from 'src/app/feature-modules/stakeholders/services/planner.service';

export interface DayDetailsDialogData {
  dayEntry: DayEntryDto | undefined;
  date: Date;
  myTours: PartialTourInfoDto[];
}

@Component({
  selector: 'app-day-details-dialog',
  templateUrl: './day-details-dialog.component.html',
  styleUrls: ['./day-details-dialog.component.css']
})
export class DayDetailsDialogComponent {
  isEditingDayNotes = false;
  editedDayNotes = '';
  
  constructor(
    private plannerService: PlannerService,
    public dialogRef: MatDialogRef<DayDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DayDetailsDialogData,
    private dialog: MatDialog
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onEdit(schedule: ScheduleEntryDto): void {
    this.dialog.open(ScheduleFormDialogComponent, {
      width: '600px',
      data: {
        mode: 'edit',
        date: this.data.date,
        myTours: this.data.myTours,
        schedule: schedule,
        dayEntries: this.data.dayEntry?.entries || []
      }
    }).afterClosed().subscribe(result => {
      if (result) {
        this.dialogRef.close(true);
      }
    });
  }

  onDelete(schedule: ScheduleEntryDto): void {
    if (confirm('Are you sure you want to delete this scheduled tour?')) {
      this.plannerService.deleteSchedule(schedule.id).subscribe({
        next: () => {
          console.log('Schedule deleted');
          this.dialogRef.close(true);
        },
        error: (err) => {
          console.error('Error deleting schedule:', err);
          alert('Error deleting schedule.');
        }
      });
    }
  }

 async onViewTourDetails(schedule: ScheduleEntryDto, event: MouseEvent): Promise<void> {
  try {
    const { TourDetailsDialogComponent } = await import('./tour-details-dialog.component');
    this.dialog.open(TourDetailsDialogComponent, {
      width: '500px',
      maxWidth: '90vw',
      minWidth: '320px',
      minHeight: '300px',
      height: 'auto',
      maxHeight: '90vh',
      data: {
        tourId: schedule.tourId,
        tourName: schedule.tourName
      }
    });
  } catch (error) {
    console.error('Failed to load tour details:', error);
    alert('Failed to open tour details. Please try again.');
  }
}

  // Day Notes Inline Edit
  onEditDayNotes(): void {
    this.isEditingDayNotes = true;
    this.editedDayNotes = this.data.dayEntry?.notes || '';
  }

  onSaveDayNotes(): void {
    if (!this.data.dayEntry) return;

    const updateDto = {
      id: this.data.dayEntry.id,
      notes: this.editedDayNotes || undefined
    };

    this.plannerService.updateDayNotes(updateDto).subscribe({
      next: (updatedDayEntry) => {
        if (this.data.dayEntry) {
          this.data.dayEntry.notes = updatedDayEntry.notes;
        }
        this.isEditingDayNotes = false;
        console.log('Day notes updated:', updatedDayEntry);
      },
      error: (err) => {
        console.error('Error updating day notes:', err);
        alert('Error updating day notes.');
      }
    });
  }

  onCancelDayNotes(): void {
    this.isEditingDayNotes = false;
    this.editedDayNotes = '';
  }

  formatDuration(start: Date, end: Date): string {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    
    if (hours > 0) {
      return `${hours}h ${mins}min`;
    }
    return `${mins}min`;
  }
}
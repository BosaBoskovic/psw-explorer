import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PlannerService } from 'src/app/feature-modules/stakeholders/services/planner.service';
import { PartialTourInfoDto, CreateScheduleDto, UpdateScheduleDto, ScheduleEntryDto } from '../model/planner.model';

export interface ScheduleFormDialogData {
  mode: 'create' | 'edit';
  date: Date;
  myTours: PartialTourInfoDto[];
  hasExistingEntry?: boolean; // samo za create mode
  schedule?: ScheduleEntryDto; // samo za edit mode
}

@Component({
  selector: 'app-schedule-form-dialog',
  templateUrl: './schedule-form-dialog.component.html',
  styleUrls: ['./schedule-form-dialog.component.css']
})
export class ScheduleFormDialogComponent implements OnInit {
  scheduleForm: FormGroup;
  isEditMode: boolean;
  myTours: PartialTourInfoDto[] = [];
  overlapWarning: string | null = null;

  constructor(
    private fb: FormBuilder,
    private plannerService: PlannerService,
    public dialogRef: MatDialogRef<ScheduleFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ScheduleFormDialogData
  ) {
    this.isEditMode = data.mode === 'edit';
    // Setup form based on mode
    if (this.isEditMode && data.schedule) {
      const startDate = new Date(data.schedule.start);
      const endDate = new Date(data.schedule.end);
      this.scheduleForm = this.fb.group({
        tourId: [data.schedule.tourId, Validators.required],
        startTime: [this.formatTime(startDate), Validators.required],
        endTime: [this.formatTime(endDate), Validators.required],
        notes: [data.schedule.notes || '']
      });
    } else {
      // Create mode
      this.scheduleForm = this.fb.group({
        tourId: [null, Validators.required],
        startTime: ['', Validators.required],
        endTime: ['', Validators.required],
        notes: [''],
        dayNotes: ['']
      });
      // Disable dayNotes if day already has entries
      if (data.hasExistingEntry) {
        this.scheduleForm.get('dayNotes')?.disable();
      }
    }
  }

  ngOnInit(): void {
    if (this.data.myTours && this.data.myTours.length > 0) {
      this.myTours = this.data.myTours;
    } else {
      this.plannerService.getMyTours().subscribe({
        next: (tours) => {
          this.myTours = tours;
        },
        error: (err) => console.error('Error loading tours:', err)
      });
    }
  }

  formatTime(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onSubmit(): void {
    if (this.scheduleForm.invalid) {
      return;
    }

    const formValue = this.scheduleForm.value;
    const dateStr = this.formatDateOnly(this.data.date);
    const startDateTime = new Date(`${dateStr}T${formValue.startTime}:00`);
    const endDateTime = new Date(`${dateStr}T${formValue.endTime}:00`);

    if (startDateTime >= endDateTime) {
      alert('Start time must be before end time!');
      return;
    }

    // --- OVERLAP CHECK (FRONTEND) ---
    // Find all existing schedules for this day (except the one being edited)
    let existingEntries: ScheduleEntryDto[] = [];
    if (this.isEditMode && this.data.schedule && (this.data as any).dayEntries) {
      // If dayEntries are passed in data (for edit)
      const scheduleId = this.data.schedule ? this.data.schedule.id : null;
      existingEntries = ((this.data as any).dayEntries as ScheduleEntryDto[]).filter(e => scheduleId == null || e.id !== scheduleId);
    } else if ((this.data as any).dayEntries) {
      // For create
      existingEntries = (this.data as any).dayEntries as ScheduleEntryDto[];
    } else if (this.data.schedule) {
      // Fallback for edit
      existingEntries = [this.data.schedule];
    }

    // Check for overlap
    const hasOverlap = existingEntries.some(entry => {
      const entryStart = new Date(entry.start);
      const entryEnd = new Date(entry.end);
      // Overlap if: (start < entryEnd) && (end > entryStart)
      return startDateTime < entryEnd && endDateTime > entryStart;
    });

    if (hasOverlap) {
      this.overlapWarning = 'Time is overlapping with an existing schedule!';
      return;
    }

    // --- END OVERLAP CHECK ---

    if (this.isEditMode && this.data.schedule) {
      // UPDATE
      const updateDto: UpdateScheduleDto = {
        id: this.data.schedule.id,
        tourId: Number(formValue.tourId),
        notes: formValue.notes || undefined,
        start: startDateTime,
        end: endDateTime
      };

      this.overlapWarning = null;
      this.plannerService.updateSchedule(updateDto).subscribe({
        next: (dayEntry) => {
          this.dialogRef.close(dayEntry);
        },
        error: (err) => {
          console.error('Error updating schedule:', err);
          if (err.error?.message && (err.error.message.toLowerCase().includes('preklap') || err.error.message.toLowerCase().includes('overlap'))) {
            this.overlapWarning = err.error.message;
          } else {
            this.overlapWarning = 'Error updating schedule. Please ensure there are no overlapping entries.';
          }
        }
      });
    } else {
      // CREATE
      const createDto: CreateScheduleDto = {
        date: dateStr,
        tourId: Number(formValue.tourId),
        notes: formValue.notes || undefined,
        dayNotes: formValue.dayNotes || undefined,
        start: startDateTime,
        end: endDateTime
      };

      this.plannerService.createSchedule(createDto).subscribe({
        next: (dayEntry) => {
          this.dialogRef.close(dayEntry);
        },
        error: (err) => {
          console.error('Error creating schedule:', err);
          alert(err.error?.message || 'Error creating schedule.');
        }
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  getTitle(): string {
    return this.isEditMode ? 'Edit Schedule' : 'Schedule Tour';
  }
// removed stray bracket from previous broken class
}
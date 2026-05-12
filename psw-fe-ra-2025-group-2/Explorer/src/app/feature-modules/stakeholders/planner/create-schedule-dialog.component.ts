import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { PlannerService } from '../services/planner.service';
import { PartialTourInfoDto, CreateScheduleDto, ScheduleEntryDto } from '../model/planner.model';
import { FullTourInfoDto } from '../model/planner.model';

export interface CreateScheduleDialogData {
  date: Date;
  myTours: PartialTourInfoDto[];
  hasExistingEntry: boolean;
  schedule?: ScheduleEntryDto;
  editMode?: boolean;
}

@Component({
  selector: 'app-create-schedule-dialog',
  templateUrl: './create-schedule-dialog.component.html',
  styleUrls: ['./create-schedule-dialog.component.css']
})
export class CreateScheduleDialogComponent implements OnInit {
  scheduleForm: FormGroup;
  minDate: string;
  myTours: PartialTourInfoDto[] = [];
  selectedTourDetails?: FullTourInfoDto;
  loadingTourDetails = false;
  overlapWarning: string | null = null;

  constructor(
    private fb: FormBuilder,
    private plannerService: PlannerService,
    public dialogRef: MatDialogRef<CreateScheduleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateScheduleDialogData
  ) {
    this.minDate = this.formatDateOnly(new Date());
  }

  ngOnInit(): void {
    this.scheduleForm = this.fb.group({
      date: [this.formatDateOnly(this.data.date), Validators.required],
      tourId: [this.data.schedule?.tourId ?? null, Validators.required],
      startTime: [this.data.schedule ? this.formatTime(this.data.schedule.start) : '', Validators.required],
      endTime: [this.data.schedule ? this.formatTime(this.data.schedule.end) : '', Validators.required],
      notes: [this.data.schedule?.notes ?? '',],
      dayNotes: ['']
    });

    // Disable dayNotes ako već ima entry za taj dan
    if (this.data.hasExistingEntry) {
      this.scheduleForm.get('dayNotes')?.disable();
    }

    // If editing, do not allow changing tour/date
    if (this.data.editMode) {
      this.scheduleForm.get('tourId')?.disable();
      this.scheduleForm.get('date')?.disable();
    }

    this.plannerService.getMyTours().subscribe({
      next: (tours: PartialTourInfoDto[]) => {
        this.myTours = tours;
      },
      error: (err: any) => console.error('Error loading purchased tours:', err)
    });

    // Ako je već selektovana tura (edit), odmah učitaj detalje
    const initialTourId = this.scheduleForm?.get('tourId')?.value;
    if (initialTourId) {
      this.onTourChange(initialTourId);
    }

    // Reaguj na promenu selekcije
    this.scheduleForm.get('tourId')?.valueChanges.subscribe((tourId: number) => {
      this.onTourChange(tourId);
    });
  }

  onTourChange(tourId: number): void {
    if (!tourId) {
      this.selectedTourDetails = undefined;
      return;
    }
    this.loadingTourDetails = true;
    this.plannerService.getTourPlannerDetails(tourId).subscribe({
      next: (details) => {
        this.selectedTourDetails = details;
        this.loadingTourDetails = false;
      },
      error: () => {
        this.selectedTourDetails = undefined;
        this.loadingTourDetails = false;
      }
    });
  }

  formatDateOnly(date: Date): string {
    if (!date) return '';
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  formatTime(date: Date | string): string {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().substring(11, 16);
  }

  onSubmit(): void {
    if (this.scheduleForm.invalid) {
      return;
    }

    const formValue = this.scheduleForm.getRawValue();
    const dateStr = formValue.date;
    // Kombinuj datum sa vremenom
    const startDateTime = new Date(`${dateStr}T${formValue.startTime}:00`);
    const endDateTime = new Date(`${dateStr}T${formValue.endTime}:00`);

    const createDto: CreateScheduleDto = {
      date: dateStr,
      tourId: formValue.tourId,
      notes: formValue.notes || undefined,
      dayNotes: formValue.dayNotes || undefined,
      start: startDateTime,
      end: endDateTime
    };

    // Validacija: start mora biti pre end
    if (createDto.start >= createDto.end) {
      this.overlapWarning = 'Start time must be before end time.';
      return;
    }

    // --- OVERLAP CHECK (FRONTEND) ---
    let existingEntries: ScheduleEntryDto[] = [];
    if ((this.data as any).scheduleEntries) {
      existingEntries = (this.data as any).scheduleEntries as ScheduleEntryDto[];
    }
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

    this.overlapWarning = null;
    this.plannerService.createSchedule(createDto).subscribe({
      next: (dayEntry: any) => {
        this.dialogRef.close(dayEntry);
      },
      error: (err: any) => {
        console.error('Error creating schedule:', err);
        if (err.error?.message && (err.error.message.toLowerCase().includes('preklap') || err.error.message.toLowerCase().includes('overlap'))) {
          this.overlapWarning = err.error.message;
        } else {
          this.overlapWarning = 'Greška pri kreiranju schedule-a. Proverite da se ne preklapa sa postojećim.';
        }
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
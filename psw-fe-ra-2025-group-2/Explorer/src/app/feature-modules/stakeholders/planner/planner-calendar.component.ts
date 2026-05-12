// ...existing code removed...
// ...existing code removed...
import { Component, OnInit } from '@angular/core';
import { PlannerService } from 'src/app/feature-modules/stakeholders/services/planner.service';
import { DayEntryDto, PartialTourInfoDto, ScheduleEntryDto, SuggestionDto } from '../model/planner.model';
import { MatDialog } from '@angular/material/dialog';
import { CreateScheduleDialogComponent } from 'src/app/feature-modules/stakeholders/planner/create-schedule-dialog.component';
import { DayDetailsDialogComponent } from 'src/app/feature-modules/stakeholders/planner/day-details-dialog.component';
import { TourDetailsDialogComponent } from 'src/app/feature-modules/stakeholders/planner/tour-details-dialog.component';
import { ScheduleFormDialogComponent } from 'src/app/feature-modules/stakeholders/planner/schedule-form-dialog.component';

interface DayWithEntries {
  date: Date;
  dayEntry: DayEntryDto;
}

@Component({
  selector: 'app-planner-calendar',
  templateUrl: './planner-calendar.component.html',
  styleUrls: ['./planner-calendar.component.css']
})
export class PlannerCalendarComponent implements OnInit {
  /**
   * Returns true if there is a suggestion for the given date.
   */
  hasSuggestionForDate(date: Date): boolean {
    const dateStr = this.formatDateOnly(date);
    return this.suggestions.some(s => s.date === dateStr);
  }
  currentYear: number = 2026;
  currentMonth: number = 1;
  
  viewMode: 'calendar' | 'list' = 'calendar';
  
  years: number[] = [2024, 2025, 2026, 2027, 2028];
  months = [
    { value: 1, name: 'January' },
    { value: 2, name: 'February' },
    { value: 3, name: 'March' },
    { value: 4, name: 'April' },
    { value: 5, name: 'May' },
    { value: 6, name: 'June' },
    { value: 7, name: 'July' },
    { value: 8, name: 'August' },
    { value: 9, name: 'September' },
    { value: 10, name: 'October' },
    { value: 11, name: 'November' },
    { value: 12, name: 'December' }
  ];

  dayEntries: DayEntryDto[] = [];
  myTours: PartialTourInfoDto[] = [];
  calendarDays: (Date | null)[] = [];
  suggestions: SuggestionDto[] = [];           // <-- DODATO
  showSuggestions: boolean = true;             // <-- DODATO
  
  weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  today: Date = new Date();

  constructor(private plannerService: PlannerService, private dialog: MatDialog) {}

  ngOnInit(): void {
    this.loadMyTours();
    this.loadPlannerData();
  }

  loadMyTours(): void {
    this.plannerService.getMyTours().subscribe({
      next: (tours) => {
        this.myTours = tours;
      },
      error: (err) => console.error('Error loading tours:', err)
    });
  }

  loadPlannerData(): void {
    this.plannerService.getPlannerForMonth(this.currentYear, this.currentMonth).subscribe({
      next: (entries) => {
        this.dayEntries = entries;
        this.generateCalendar();
        this.loadSuggestions();                 // <-- DODATO
      },
      error: (err) => console.error('Error loading planner:', err)
    });
  }

  // <-- DODATO
  loadSuggestions(): void {
    this.plannerService.getSuggestions(this.currentYear, this.currentMonth).subscribe({
      next: (suggestions) => {
        this.suggestions = suggestions;
        console.log('Loaded suggestions:', suggestions);
      },
      error: (err) => console.error('Error loading suggestions:', err)
    });
  }

  generateCalendar(): void {
    const firstDay = new Date(this.currentYear, this.currentMonth - 1, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth, 0);
    
    const daysInMonth = lastDay.getDate();
    
    let startDayOfWeek = firstDay.getDay();
    startDayOfWeek = startDayOfWeek === 0 ? 6 : startDayOfWeek - 1;
    
    this.calendarDays = [];
    
    for (let i = 0; i < startDayOfWeek; i++) {
      this.calendarDays.push(null);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      this.calendarDays.push(new Date(this.currentYear, this.currentMonth - 1, day));
    }
  }

  getDayEntry(date: Date | null): DayEntryDto | undefined {
    if (!date) return undefined;
    
    const dateStr = this.formatDateOnly(date);
    return this.dayEntries.find(entry => entry.date === dateStr);
  }

  formatDateOnly(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onMonthChange(): void {
    this.loadPlannerData();
  }

  onYearChange(): void {
    this.loadPlannerData();
  }

  previousMonth(): void {
    if (this.currentMonth === 1) {
      this.currentMonth = 12;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.loadPlannerData();
  }

  nextMonth(): void {
    if (this.currentMonth === 12) {
      this.currentMonth = 1;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.loadPlannerData();
  }

  isToday(date: Date | null): boolean {
    if (!date) return false;
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  openCreateDialog(date: Date): void {
    const dayEntry = this.getDayEntry(date);
    const scheduleEntries = dayEntry ? dayEntry.entries : [];
    const dialogRef = this.dialog.open(CreateScheduleDialogComponent, {
      width: '600px',
      data: {
        date: date,
        myTours: this.myTours,
        hasExistingEntry: !!dayEntry,
        scheduleEntries: scheduleEntries
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      console.log('Dialog result:', result);
      
      if (result) {
        const index = this.dayEntries.findIndex(e => e.id === result.id);
        
        if (index !== -1) {
          this.dayEntries[index] = result;
        } else {
          this.dayEntries.push(result);
        }
        
        this.loadSuggestions();                 // <-- DODATO
        console.log('Updated dayEntries:', this.dayEntries);
      }
    });
  }

  openDayDetails(date: Date): void {
    console.log('Opening day details for:', date);
    
    const dayEntry = this.getDayEntry(date);
    
    const dialogRef = this.dialog.open(DayDetailsDialogComponent, {
      width: '700px',
      maxHeight: '90vh',
      data: {
        dayEntry: dayEntry,
        date: date
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPlannerData();
      }
    });
  }

  isFutureOrToday(date: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const checkDate = new Date(date);
    checkDate.setHours(0, 0, 0, 0);
    return checkDate >= today;
  }

  goToMyMonth(): void {
    const today = new Date();
    this.currentYear = today.getFullYear();
    this.currentMonth = today.getMonth() + 1;
    this.viewMode = 'list';
    this.loadPlannerData();
  }

  toggleToCalendarView(): void {
    this.viewMode = 'calendar';
  }

  getDaysWithEntries(): DayWithEntries[] {
    const daysWithEntries: DayWithEntries[] = [];
    
    for (const entry of this.dayEntries) {
      if (entry.entries && entry.entries.length > 0) {
        const [year, month, day] = entry.date.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        daysWithEntries.push({ date, dayEntry: entry });
      }
    }
    
    daysWithEntries.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    return daysWithEntries;
  }

  getMonthName(): string {
    return this.months.find(m => m.value === this.currentMonth)?.name || '';
  }

  openTourDetails(schedule: any): void {
    this.dialog.open(TourDetailsDialogComponent, {
      width: '500px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      data: {
        tourId: schedule.tourId,
        tourName: schedule.tourName
      }
    });
  }

  editTour(schedule: ScheduleEntryDto): void {
    // Pronađi sve termine za taj dan (kao i onEdit iz day-details-dialog)
    const dateStr = this.formatDateOnly(new Date(schedule.start));
    const dayEntry = this.dayEntries.find(entry => entry.date === dateStr);
    const dayEntries = dayEntry ? dayEntry.entries : [];
    this.dialog.open(ScheduleFormDialogComponent, {
      width: '600px',
      data: {
        mode: 'edit',
        date: schedule.start,
        myTours: this.myTours,
        schedule: schedule,
        dayEntries: dayEntries
      }
    }).afterClosed().subscribe(result => {
      if (result) {
        this.loadPlannerData();
      }
    });
  }

  deleteTour(schedule: any): void {
    if (confirm('Da li ste sigurni da želite da obrišete ovu turu?')) {
      this.plannerService.deleteSchedule(schedule.id).subscribe({
        next: () => this.loadPlannerData(),
        error: err => alert('Greška pri brisanju ture!')
      });
    }
  }

  getFirstDayOfCurrentMonth(): Date {
    return new Date(this.currentYear, this.currentMonth - 1, 1);
  }

  // <-- DODATO - Suggestions methods
  toggleSuggestions(): void {
    this.showSuggestions = !this.showSuggestions;
  }

getSuggestionIcon(kind: string): string {
  switch (kind) {
    case 'TooManyTours':
      return 'event_busy'; // Previše tura - zabranjeni događaj
    case 'TightSchedule':
      return 'access_time'; // Gust raspored - sat/vreme
    case 'SmallTimeSlot':
      return 'warning'; // Premalo vremena - upozorenje
    case 'OverbookedSchedule':
      return 'error'; // Preklapanje termina - crvena greska
    case 'MissingNotes':
      return 'sticky_note_2'; // Nedostaju beleške
    case 'UnassignedTour':
      return 'help_outline'; // Tura bez vodiča
    case 'Holiday':
      return 'celebration'; // Praznik
    default:
      return 'info';
  }
}

  getSuggestionClass(kind: string): string {
    switch (kind) {
      case 'TooManyTours':
        return 'suggestion-too-many';
      case 'TightSchedule':
        return 'suggestion-tight';
      case 'SmallTimeSlot':
        return 'suggestion-insufficient';
      default:
        return 'suggestion-default';
    }
  }

  formatSuggestionDate(dateStr: string): string {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  onSuggestionClick(suggestion: SuggestionDto): void {
    // UVEK otvori day-details-dialog za taj dan
    const [year, month, day] = suggestion.date.split('-').map(Number);
    this.openDayDetails(new Date(year, month - 1, day));
  }
}
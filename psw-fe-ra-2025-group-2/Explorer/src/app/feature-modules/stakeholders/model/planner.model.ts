export interface DateTimeInterval {
  start: Date;
  end: Date;
}

export interface EquipmentDto {
  id: number;
  name: string;
  description?: string;
}

export interface PartialTourInfoDto {
  id: number;
  name: string;
}

import { AverageCost } from 'src/app/feature-modules/tour-authoring/models/tour.model';

export interface FullTourInfoDto {
  id: number;
  name: string;
  difficulty: number;
  lengthKm?: number;
  walkingMinutes: number;
  bicycleMinutes: number;
  carMinutes: number;
  equipment: EquipmentDto[];
  firstKeyPointLatitude: number;
  firstKeyPointLongitude: number;
  // Optional average cost provided by backend for planner-details endpoint
  averageCost?: AverageCost | null;
}

export interface ScheduleEntryDto {
  id: number;
  tourId: number;
  tourName?: string;
  notes?: string;
  start: Date;
  end: Date;
}

export interface DayEntryDto {
  id: number;
  touristId: number;
  date: string; // DateOnly kao string u formatu "YYYY-MM-DD"
  notes?: string;
  entries: ScheduleEntryDto[];
}

export interface CreateScheduleDto {
  date: string; // DateOnly kao string u formatu "YYYY-MM-DD"
  tourId: number;
  notes?: string;
  dayNotes?: string;
  start: Date;
  end: Date;
}

export interface UpdateScheduleDto {
  id: number;
  tourId: number;
  notes?: string;
  start: Date;
  end: Date;
}

export interface UpdateDayNotesDto {
  id: number;
  notes?: string;
}

export interface SuggestionDto {
  date: string;
  kind: 'TooManyTours' | 'TightSchedule' | 'SmallTimeSlot' | 'OverbookedSchedule';
  message: string;
}
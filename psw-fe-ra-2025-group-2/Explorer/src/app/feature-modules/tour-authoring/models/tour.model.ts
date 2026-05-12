import { KeyPoint } from './key-point.model';

export enum TourStatus {
  Draft = 0,
  Published = 1,
  Archived = 2
}

export enum TransportType {
  Walking = 0,
  Bicycle = 1,
  Car = 2
}

export interface TourDuration {
  transportType: TransportType;
  minutes: number;
}

export interface TourReview {
  id?: number;
  tourId: number;
  executionId: number;
  rating: number;
  comment: string;
  touristId: number;
  reviewDate?: Date;
  completedPercentage: number;
  images: string[];
  touristName?: string; // Ovo nam treba za prikaz
}

export interface Tour {
    id?: number;
    name: string;
    description: string;
    difficulty: number;
    tags?: string[];
    status?: TourStatus;
    price?: number;
    lengthKm?: number;
    coverImageUrl?: string | null;
    keyPoints?: KeyPoint[];
    durations?: TourDuration[];
    publishedAt?: string | null;
    requiredEquipmentIds?: number[];
    isActive?: boolean;
    canBeStarted?: boolean;
    averageRating?: number;
    reviews?: TourReview[];
    environmentType?: number;
    suitableFor?: number[];
    foodTypes?: number[];
    adventureLevel?: number;
    activityTypes?: number[];
    averageCost?: AverageCost;
     purchasesCount?: number;
    startsCount?: number;
}

export interface AverageCostBreakdown {
  tickets: number;
  transport: number;
  foodAndDrink: number;
  other: number;
}

export interface AverageCost {
  totalPerPerson: number;
  currency: 'RSD' | 'EUR';
  breakdown: AverageCostBreakdown;
  disclaimer: string;
   
}
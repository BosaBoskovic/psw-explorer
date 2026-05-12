export interface TourReviewPublic {
  id: number;
  rating: number;
  comment: string;
  reviewDate: string;
  completedPercentage: number;
  images: string[];
  touristId: number;
  touristName: string;
}

export interface KeyPointPreview {
  name: string;
  description: string;
}

export interface PublishedTourPreview {
  id: number;
  name: string;
  description: string;
  difficulty: number;
  price?: number;
  tags?: string[];

  coverImageUrl?: string | null;

  firstKeyPoint?: KeyPointPreview;

  reviews: TourReviewPublic[];
  averageRating: number;

  keyPointCount: number;
  totalDurationMinutes: number;
  lengthKm?: number;
  placeName?: string;
  // Optional average cost included by backend for published previews
  averageCost?: import('./tour.model').AverageCost | null;
  hasAuthorAward?: boolean;
  authorAwardName?: string;
}

export interface TourReview {
  id?: number;
  rating: number;
  comment: string;
  tourId: number;
  reviewDate?: Date; 
  touristId: number;
  images: string[];
  completedPercentage: number;
}
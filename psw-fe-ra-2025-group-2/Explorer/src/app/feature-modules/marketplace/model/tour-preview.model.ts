export interface TourPreview {
  id: number;
  name: string;
  description?: string;
  difficulty: number;
  price: number;
  lengthKm?: number;

  keyPointCount?: number;

  firstKeyPoint?: {
    name: string;
    latitude: number;
    longitude: number;
    imageUrl?: string;
  };

  averageRating?: number;
}

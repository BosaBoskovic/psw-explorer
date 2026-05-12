export interface TouristPreference {
  id: number;
  touristId: number;
  preferredDifficulty: TourDifficulty;
  walkingScore: number;    // 0-3
  bicycleScore: number;    // 0-3
  carScore: number;        // 0-3
  boatScore: number;       // 0-3
  tags: string[];
}

export enum TourDifficulty {
  Easy = 0,
  Medium = 1,
  Hard = 2
}
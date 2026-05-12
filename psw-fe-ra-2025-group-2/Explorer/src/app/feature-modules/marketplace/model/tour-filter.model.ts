export enum TourEnvironmentType {
  Urban = 1,
  Nature = 2,
  Mixed = 3
}

export enum FoodType {
  Vegetarian = 1,
  Vegan = 2,
  GlutenFree = 3,
  LocalCuisine = 4,
  FastFood = 5,
  Finedining = 6,
  StreetFood = 7
}

export enum AdventureLevel {
  Low = 1,
  Medium = 2,
  High = 3
}

export enum ActivityType {
  Adrenaline = 1,
  Cultural = 2,
  Relaxing = 3
}

export enum SuitableFor {
  Students = 1,
  Children = 2,
  Elderly = 3,
  Families = 4,
  Adults = 5
}

export interface TourFilterDto {
  page: number;
  pageSize: number;
  environmentType?: number;
  minPrice?: number;
  maxPrice?: number;
  suitableFor?: string;
  foodTypes?: string;
  adventureLevel?: string;
  activityTypes?: string;
}

export interface TourFilterState {
  environmentType?: TourEnvironmentType;
  minPrice?: number;
  maxPrice?: number;
  suitableFor: SuitableFor[];
  foodTypes: FoodType[];
  adventureLevel?: AdventureLevel;
  activityTypes: ActivityType[];
  sortBy: string;
  difficulty: number[];
}

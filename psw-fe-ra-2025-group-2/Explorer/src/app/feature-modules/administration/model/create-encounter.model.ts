export interface CreateEncounterDto {
    name: string;
    description: string;
    type: string;
    xp: number;
    latitude: number;
    longitude: number;
    
    requiredPeople?: number;
    range?: number;
    
    imageUrl?: string;
    imageLatitude?: number;
    imageLongitude?: number;
    distanceTreshold?: number;

    favoriteTourId?: number;
    favoriteBlogId?: number;
}

export interface TouristProgressDto {
    userId: number;
    totalXp: number;
    level: number;
    canCreateChallenges: boolean;
}
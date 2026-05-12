export interface Encounter {
    id: number;
    name: string;
    description: string;
    latitude: number;
    longitude: number;
    XP: number;
    state: string;
    type: string;  

    requiredPeople?: number;
    range?: number;

    imageUrl?: string;
    imageLatitude?: number;
    imageLongitude?: number;
    distanceTreshold?: number;
}
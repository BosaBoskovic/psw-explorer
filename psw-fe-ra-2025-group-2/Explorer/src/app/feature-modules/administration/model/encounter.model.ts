export interface Encounter {
  id: number;
  name: string;
  description: string;
  XP: number;
  type: 'Social' | 'Location' | 'Miscellaneous';
  latitude: number;
  longitude: number;
  state: 'Draft' | 'Active' | 'Archived';

  // HiddenLocation (opciono)
  ImageUrl?: string;
  ImageLatitude?: number;
  ImageLongitude?: number;
  DistanceTreshold?: number;

  range?: number;
  requiredPeople?: number;
}

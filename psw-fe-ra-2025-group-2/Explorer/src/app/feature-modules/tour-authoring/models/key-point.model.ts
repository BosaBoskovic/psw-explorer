export interface KeyPointImage {
  id?: number;
  url: string;
  isCover: boolean;
  orderIndex: number;
}

export interface KeyPoint {
  id?: number;
  ordinalNo: number;
  name: string;
  description: string;
  secretText: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  authorId?: number;
  publicStatus?: string;
  isPublic?: boolean;
  suggestForPublicUse?: boolean;

  images?: KeyPointImage[];

  encounterId?: number;
  isEncounterRequired?: boolean;
  osmClass?: string;
  osmType?: string;
}

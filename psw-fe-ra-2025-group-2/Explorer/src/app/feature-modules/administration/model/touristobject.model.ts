export interface TouristObject {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
}

export const TOURIST_OBJECT_CATEGORIES = {
  WC: 'wc',
  RESTAURANT: 'restaurant',
  PARKING: 'parking',
  OTHER: 'other'
} as const;

export class TouristObjectCategoryUtil {
  private static readonly categoryLabels: Map<string, string> = new Map([
    ['wc', 'WC'],
    ['restaurant', 'Restaurant'],
    ['parking', 'Parking'],
    ['other', 'Other']
  ]);

  static getLabel(category: string): string {
    return this.categoryLabels.get(category?.toLowerCase()) || 'Unknown';
  }

  static getAllCategories(): { value: string; label: string }[] {
    return [
      { value: 'wc', label: 'WC' },
      { value: 'restaurant', label: 'Restaurant' },
      { value: 'parking', label: 'Parking' },
      { value: 'other', label: 'Other' }
    ];
  }
}
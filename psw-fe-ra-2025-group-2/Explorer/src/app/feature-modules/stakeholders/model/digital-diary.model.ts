
export interface DigitalDiary {
  id?: number;
  name: string;
  createdDate: Date;
  status: 'draft' | 'published' | 'archived';
  city?: string;
  country?: string;
  ownerId?: number;
}
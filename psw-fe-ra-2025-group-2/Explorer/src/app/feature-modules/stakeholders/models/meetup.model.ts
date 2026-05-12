export interface MeetupDto {
  id?: number;
  name: string;
  description: string;
  date: string; // ISO string from server
  latitude: number;
  longitude: number;
  creatorId: number;
}
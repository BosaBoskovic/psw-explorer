export interface AppRating {
  id?: number;
  userId: number;
  score: number;
  comment?: string;
  createdAt: Date;
  updatedAt?: Date; 

}
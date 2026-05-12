export enum TourReportState {
  Pending = 'Pending',
  Accepted = 'Accepted',
  Rejected = 'Rejected'
}

export interface TourReport {
  tourId: number;
  touristId: number;
  reportReason: string;
  id?: number;
  tourName?: string;
  touristName?: string;
  state?: TourReportState | string;
}
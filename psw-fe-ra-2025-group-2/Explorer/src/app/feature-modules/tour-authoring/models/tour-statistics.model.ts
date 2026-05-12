export interface TourStatistics {
  tourId: number;
  tourName: string;
  totalPurchases: number;
  startedCount: number;
  range0To25: number;
  range26To50: number;
  range51To75: number;
  range76To100: number;
  averageCompletionPercentage: number;
}

export interface OverallStatistics {
  totalPurchases: number;
  totalStarted: number;
  range0To25: number;
  range26To50: number;
  range51To75: number;
  range76To100: number;
  averageCompletionPercentage: number;
}

export interface TourStatisticsResponse {
  tourStatistics: TourStatistics[];
  overallStatistics: OverallStatistics;
}

export interface KeyPointEncounterStatistics {
  tourId: number;
  tourName: string;
  keyPoints: KeyPointStatistic[];
}

export interface KeyPointStatistic {
  keyPointId: number;
  name: string;
  ordinalNo: number;
  touristsArrived: number;
  encounter: EncounterStatistic | null;
}

export interface EncounterStatistic {
  encounterId: number;
  encounterName: string;
  totalAttempts: number;
  successfulAttempts: number;
  successRate: number;
}
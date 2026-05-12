export interface ClubLeaderboardRow {
  rank: number;
  touristId: number;
  username: string;
  level: number;
  totalXp: number;
}

export interface ClubLeaderboardClubRow {
  rank: number;
  clubId: number;
  clubName: string;
  membersCount: number;
  totalXp: number;
}

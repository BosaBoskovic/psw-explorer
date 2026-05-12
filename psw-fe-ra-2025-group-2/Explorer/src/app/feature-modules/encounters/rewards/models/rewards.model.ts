export interface UserRewardDto {
  userId: number;
  level: number;
  couponCode: string;
  discountPercentage: number;
  grantedAt: Date;
  validUntil: Date | null;
  isUsed: boolean;
  description: string;
}

export interface LevelRewardDto {
  level: number;
  discountPercentage: number;
  couponValidityDays: number;
  description: string;
}

export interface RedeemCouponRequestDto {
  userId: number;
  couponCode: string;
  tourId?: number;
}

export enum RewardStatus {
  Active = 'active',
  Expired = 'expired',
  Used = 'used'
}
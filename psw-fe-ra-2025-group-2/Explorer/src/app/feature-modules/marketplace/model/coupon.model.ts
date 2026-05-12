export interface Coupon {
  code: string;
  discountPercentage: number;
  validUntil?: string;
  isActive: boolean;
  tourId?: number;
  tourName?: string;
  authorId: number;
}

export interface CouponCreateDto {
  code: string;
  discountPercentage: number;
  validUntil?: string;
  tourId?: number;
}
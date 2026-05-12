export interface Bundle {
  id: number;
  name: string;
  price: number;
  status: BundleStatus;
  authorId: number;
  tourIds: number[];
  totalToursPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum BundleStatus {
  Draft = 0,
  Published = 1,
  Archived = 2
}

export interface CreateBundleDto {
  name: string;
  price: number;
  tourIds: number[];
  totalToursPrice?: number;
}

export interface UpdateBundleDto {
  name: string;
  price: number;
  tourIds: number[];
  totalToursPrice?: number;
}
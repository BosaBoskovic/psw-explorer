export interface PublicKeyPointDto {
  id: number;
  name: string;
  description: string;
  secretText: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  authorId: number;
  status: PublicKeyPointStatus;
  createdAt: Date;
  sourceTourId?: number;
  sourceOrdinalNo?: number;
}

export interface PublicKeyPointRequestDto {
  id: number;
  publicKeyPointId: number;
  authorId: number;
  status: PublicKeyPointRequestStatus;
  createdAt: Date;
  processedAt?: Date;
  rejectionReason?: string;
  publicKeyPoint?: PublicKeyPointDto;
}

export interface SubmitKeyPointRequestDto {
  tourId: number;
  ordinalNo: number;
}

export interface RejectRequestDto {
  reason?: string;
}

export enum PublicKeyPointStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export enum PublicKeyPointRequestStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected'
}

export enum NotificationType {
  PublicKeyPointApproved = 'PublicKeyPointApproved',
  PublicKeyPointRejected = 'PublicKeyPointRejected',
  NewPublicKeyPointRequest = 'NewPublicKeyPointRequest'
}

export interface NotificationDto {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: Date;
}

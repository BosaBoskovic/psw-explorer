export interface Notification {
    id: number;
    touristId: number;
    message: string;
    createdAt: Date;
    isRead: boolean;
    type: 'WalletDeposit' | 'General';
  }
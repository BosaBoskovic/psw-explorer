import { Component, OnInit } from '@angular/core';
import { RewardService } from '../rewards.service';
import { UserRewardDto, RewardStatus } from '../models/rewards.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { Route, Router } from '@angular/router';

@Component({
  selector: 'app-my-rewards',
  templateUrl: './my-rewards.component.html',
  styleUrls: ['./my-rewards.component.css']
})
export class MyRewardsComponent implements OnInit {
  rewards: UserRewardDto[] = [];
  isLoading = true;
  errorMessage: string = '';
  user: User | null = null;

  constructor(
    private rewardService: RewardService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe((user) => {
      this.user = user;
      if (user && user.id) {
        this.loadRewards(user.id);
      }
    });
  }

  loadRewards(userId: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.rewardService.getUserRewards(userId).subscribe({
      next: (data: UserRewardDto[]) => {
        this.rewards = data;
        this.isLoading = false;
      },
      error: (error: any) => {
        this.isLoading = false;
        this.errorMessage = 'Error loading rewards. Please try again.';
        console.error('Error loading rewards:', error);
      }
    });
  }

  getRewardStatus(reward: UserRewardDto): RewardStatus {
    if (reward.isUsed) {
      return RewardStatus.Used;
    }
    
    if (reward.validUntil && new Date(reward.validUntil) < new Date()) {
      return RewardStatus.Expired;
    }

    return RewardStatus.Active;
  }

  goToShoppingCart(): void {
    this.router.navigate(['/shopping-cart']);
  }

  getStatusClass(status: RewardStatus): string {
    switch (status) {
      case RewardStatus.Active:
        return 'status-active';
      case RewardStatus.Expired:
        return 'status-expired';
      case RewardStatus.Used:
        return 'status-used';
      default:
        return '';
    }
  }

  getStatusLabel(status: RewardStatus): string {
    switch (status) {
      case RewardStatus.Active:
        return 'ACTIVE';
      case RewardStatus.Expired:
        return 'EXPIRED';
      case RewardStatus.Used:
        return 'USED';
      default:
        return '';
    }
  }

  getStatusIcon(status: RewardStatus): string {
    switch (status) {
      case RewardStatus.Active:
        return 'check_circle';
      case RewardStatus.Expired:
        return 'schedule';
      case RewardStatus.Used:
        return 'done_all';
      default:
        return 'info';
    }
  }

  formatDate(date: Date | null): string {
    if (!date) return 'No expiration';
    
    const rewardDate = new Date(date);
    return rewardDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  copyCouponCode(code: string): void {
    navigator.clipboard.writeText(code).then(() => {
      alert('Coupon code copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy:', err);
    });
  }

  getDaysUntilExpiry(validUntil: Date | null): number {
    if (!validUntil) return -1;
    
    const now = new Date();
    const expiry = new Date(validUntil);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }

  get activeRewards(): UserRewardDto[] {
    return this.rewards.filter(r => this.getRewardStatus(r) === RewardStatus.Active);
  }

  get expiredRewards(): UserRewardDto[] {
    return this.rewards.filter(r => this.getRewardStatus(r) === RewardStatus.Expired);
  }

  get usedRewards(): UserRewardDto[] {
    return this.rewards.filter(r => this.getRewardStatus(r) === RewardStatus.Used);
  }
}
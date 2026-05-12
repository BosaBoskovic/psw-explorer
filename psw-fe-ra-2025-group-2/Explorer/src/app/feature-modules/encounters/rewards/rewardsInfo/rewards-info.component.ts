import { Component, OnInit } from '@angular/core';
import { RewardService } from '../rewards.service';
import { LevelRewardDto } from '../models/rewards.model';
import { EncounterService } from 'src/app/feature-modules/administration/encounter.service';
import { TouristProgressDto } from 'src/app/feature-modules/administration/model/create-encounter.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'app-rewards-info',
  templateUrl: './rewards-info.component.html',
  styleUrls: ['./rewards-info.component.css']
})
export class RewardsInfoComponent implements OnInit {
  levelRewards: LevelRewardDto[] = [];
  progress: TouristProgressDto | null = null;
  isLoading = true;
  errorMessage: string = '';
  user: User | null = null;

  constructor(
    private rewardService: RewardService,
    private encounterService: EncounterService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.authService.user$.subscribe((user) => {
      this.user = user;
      if (user) {
        this.loadData();
      }
    });
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Load level rewards
    this.rewardService.getAllLevelRewards().subscribe({
      next: (rewards: LevelRewardDto[]) => {
        this.levelRewards = rewards.sort((a, b) => a.level - b.level);
      },
      error: (error) => {
        this.errorMessage = 'Error loading level rewards.';
        console.error('Error loading level rewards:', error);
      }
    });

    // Load user progress
    this.encounterService.getMyProgress().subscribe({
      next: (progress: TouristProgressDto) => {
        this.progress = progress;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Error loading your progress.';
        this.isLoading = false;
        console.error('Error loading progress:', error);
      }
    });
  }

  isLevelReached(level: number): boolean {
    return (this.progress?.level ?? 0) >= level;
  }

  getLevelStatus(level: number): 'completed' | 'current' | 'locked' {
    const currentLevel = this.progress?.level ?? 0;
    
    if (currentLevel > level) {
      return 'completed';
    } else if (currentLevel === level) {
      return 'current';
    } else {
      return 'locked';
    }
  }

  getLevelStatusClass(level: number): string {
    const status = this.getLevelStatus(level);
    return `level-${status}`;
  }

  getProgressToNextReward(): { current: number; next: number; percentage: number } | null {
    if (!this.progress) return null;

    const currentLevel = this.progress.level;
    const nextRewardLevel = this.levelRewards.find(r => r.level > currentLevel);

    if (!nextRewardLevel) {
      return null;
    }

    const previousRewardLevel = this.levelRewards
      .filter(r => r.level <= currentLevel)
      .sort((a, b) => b.level - a.level)[0]?.level ?? 0;

    const totalLevels = nextRewardLevel.level - previousRewardLevel;
    const completedLevels = currentLevel - previousRewardLevel;
    const percentage = (completedLevels / totalLevels) * 100;

    return {
      current: currentLevel,
      next: nextRewardLevel.level,
      percentage: Math.min(percentage, 100)
    };
  }
}
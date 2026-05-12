import { Component, Input, OnChanges } from '@angular/core';
import { ClubBadgesService } from '../../services/club-badges.service';

@Component({
  selector: 'app-club-badges',
  templateUrl: './club-badges.component.html',
  styleUrls: ['./club-badges.component.css']
})
export class ClubBadgesComponent implements OnChanges {
  @Input() clubId!: number;

  loading = false;
  milestones: number[] = [];
  error: string | null = null;

  constructor(private badgesService: ClubBadgesService) {}

  ngOnChanges(): void {
    if (!this.clubId) return;
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;

    this.badgesService.getBadges(this.clubId).subscribe({
      next: (res) => {
        this.milestones = (res ?? []).slice().sort((a, b) => a - b);
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not load badges.';
        this.loading = false;
      }
    });
  }

  recalculate(): void {
    this.loading = true;
    this.error = null;

    this.badgesService.recalculate(this.clubId, 500).subscribe({
      next: (res) => {
        this.milestones = (res.currentMilestones ?? []).slice().sort((a, b) => a - b);
        this.loading = false;
      },
      error: () => {
        this.error = 'Could not recalculate badges.';
        this.loading = false;
      }
    });
  }

  badgeIcon(milestone: number): string {
    // VARIJANTA A (assets):
    return `assets/badges/club_xp_${milestone}.jpeg`;

    // VARIJANTA B (backend wwwroot):
    // return `/badges/club_xp_${milestone}.png`;
  }
}

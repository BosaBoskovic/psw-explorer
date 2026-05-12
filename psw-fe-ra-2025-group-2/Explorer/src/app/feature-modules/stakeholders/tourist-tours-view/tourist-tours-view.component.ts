import { AfterViewInit, Component, OnInit } from '@angular/core';
import { Tour } from '../../tour-authoring/models/tour.model';
import { TouristToursService } from '../tourist-tours.service';
import { Router } from '@angular/router';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { TooltipService } from 'src/app/shared/tooltip/tooltip.service';
import { HelpService } from 'src/app/feature-modules/stakeholders/help.service';
import { TOOLTIP_CONFIGS } from 'src/app/shared/tooltip/tooltip-configs';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

@Component({
  selector: 'xp-tourist-tours-view',
  templateUrl: './tourist-tours-view.component.html',
  styleUrls: ['./tourist-tours-view.component.css']
})
export class TouristToursViewComponent implements OnInit, AfterViewInit {
  tours: Tour[] = [];
  tooltipsEnabled = true;
  user: User | null = null;

  constructor(
    private touristToursService: TouristToursService, 
    private router: Router,
    private gaService: GoogleAnalyticsService,
    private tooltipService: TooltipService,
    private helpService: HelpService,
    private authService: AuthService
  ) {}

  ngOnInit(): void{
    this.helpService.getHelpSettings().subscribe({
      next: (settings) => {
        this.tooltipsEnabled = settings.showTooltips;
      }
    });

    this.authService.user$.subscribe(user => {
       this.user = user;
    });

    this.touristToursService.getTours().subscribe({
      next: (res: Tour[]) => {
        this.tours = res;
      }
    })
  }

  ngAfterViewInit(): void {
      setTimeout(() => {

        if (this.user?.role !== 'tourist' || !this.tooltipsEnabled) return;

        if(this.tours.length === 0){
          this.showTooltip('MY_TOURS_EMPTY');
        }else{
          this.showTooltip('MY_TOURS_CARD');
        }
      }, 500);
  }

  private showTooltip(configKey: string) : void{
    if(!this.tooltipsEnabled || this.user?.role !== 'tourist') return;

    const config = TOOLTIP_CONFIGS[configKey];
    if(config){
      this.tooltipService.show(config, this.user?.role);
    }
  }

  onStart(tour: Tour): void{
    this.gaService.event('start_tour_intent', 'tour', tour.name);
    // FIX: Dodao početni slash za apsolutnu putanju
    this.router.navigate([`/tourist/key-point-display/${tour.id}`]);
  }


  getDifficultyLabel(difficulty: number): string {
    switch (difficulty) {
      case 1: return 'Very Easy';
      case 2: return 'Easy';
      case 3: return 'Medium';
      case 4: return 'Hard';
      case 5: return 'Very Hard';
      default: return `Unknown`;
    }
  }

  onShowReviews(tour: Tour): void {
    // FIX: Dodao početni slash i ovde za konzistentnost
    this.router.navigate([`/tourist/tour-reviews/${tour.id}`]);
  }
}
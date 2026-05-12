import { Component, OnInit } from '@angular/core';
import { OnboardingService } from '../onboarding.service';
import { OnboardingSlide } from '../model/onboarding.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'xp-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.css']
})
export class OnboardingComponent implements OnInit {
  slides: OnboardingSlide[] = [];
  currentSlideIndex: number = 0;
  userId: number;
  shouldShow: boolean = false;

  constructor(
    private service: OnboardingService,
    private authService: AuthService,
    private router: Router
  ) { }

  isLastSlide(): boolean {
    return this.currentSlideIndex === this.slides.length - 1;
  }
  goToSlide(index: number): void {
    this.currentSlideIndex = index;
  }
  
  exploreTours(): void {
    this.service.completeOnboarding(this.userId).subscribe(() => {
      this.shouldShow = false;
      const user = this.authService.user$.value;

    if (user.role.toLowerCase() === 'author') {
      // Ako je autor, šaljemo ga na kreiranje nove ture
      this.router.navigate(['/author/tours/new']);
    } else {
      // Ako je turista (ili bilo ko drugi), šaljemo ga na pretragu tura
      this.router.navigate(['/search']);
    }
  });
  }

  getIcon(): string {
    const currentSlide = this.slides[this.currentSlideIndex];
    if (!currentSlide) return 'terrain';
  
    // Ako je Turista (Role 0)
    if (currentSlide.role === 0) {
      switch (currentSlide.ordinal) {
        case 1: return 'terrain';   // Welcome
        case 2: return 'travel_explore';// Discover tours
        case 3: return 'extension';     // Encounters/Challenges
        case 4: return 'assignment';    // Know what you get
        case 5: return 'shopping_cart'; // Buy and start
        case 6: return 'celebration';   // Ready to begin
        default: return 'terrain';
      }
    } 
    // Ako je Autor (Role 1)
    else {
      switch (currentSlide.ordinal) {
        case 1: return 'terrain';  // Welcome future guide
        case 2: return 'edit_road';      // Create tours
        case 3: return 'add_location';   // Shape journey
        case 4: return 'publish';       // Publish
        case 5: return 'rocket_launch'; // Start building
        default: return 'terrain';
      }
    }
  }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      if (user && user.id && user.id !== 0) {
        this.userId = user.id;
        
        const roleNumber = user.role.toLowerCase() === 'tourist' ? 0 : 1;
        
        this.checkProgress(this.userId, roleNumber);
      }
    });
  }


  checkProgress(userId: number, role: number): void {
    this.service.getProgress(userId).subscribe({
      next: (progress) => {
        if (!progress.hasCompletedOnboarding) {
          this.loadSlides(role);
        } else {
          this.shouldShow = false;
        }
      },
      error: (err) => {
        console.error('Greška pri proveri progresa', err);
      }
    });
  }
  loadSlides(role: number): void {
    this.service.getSlides(role).subscribe(result => {
      this.slides = result;
      this.shouldShow = this.slides.length > 0;
    });
  }

  nextSlide(): void {
    if (this.currentSlideIndex < this.slides.length - 1) {
      this.currentSlideIndex++;
    } else {
      this.finish();
    }
  }

  skip(): void {
    this.finish();
  }

  finish(): void {
    this.service.completeOnboarding(this.userId).subscribe(() => {
      this.shouldShow = false;
    });
  }
}
import { Component, OnInit,ViewEncapsulation, HostListener, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { HelpModalComponent } from '../../stakeholders/help-settings/help-settings.component';

@Component({
  selector: 'xp-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  encapsulation: ViewEncapsulation.None,
})


export class NavbarComponent implements OnInit {

  menuOpen = false;
  user: User | undefined;

  profileMenuOpen = false;
  burgerMenuOpen = false;

  @ViewChild('helpModal', { static: false }) helpModal!: HelpModalComponent;

  constructor(private authService: AuthService,
              private gaService: GoogleAnalyticsService,
              private elRef: ElementRef,
              private router: Router
            ) {}
    goToPlanner(): void {
      this.router.navigate(['/tourist/planner']);
    }
  
  closeMenu(): void {
    this.menuOpen = false;
  }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
      console.log('NAVBAR USER:', user);
    });
  }

  

  onLogout(): void {
    this.authService.logout();
    this.closeAllMenus();
    this.gaService.event('logout', 'user_action', 'User Logged Out');
  }

  get isLoggedIn(): boolean {
    return !!this.user && this.user.username !== "";
  }

  trackMenuClick(featureName: string): void {
    this.gaService.event('menu_click', 'navigation', featureName);
  }

  toggleProfileMenu(): void {
    this.profileMenuOpen = !this.profileMenuOpen;
    this.burgerMenuOpen = false;
  }

  toggleBurgerMenu(): void {
    this.burgerMenuOpen = !this.burgerMenuOpen;
    this.profileMenuOpen = false;
  }

  closeAllMenus(): void {
    this.profileMenuOpen = false;
    this.burgerMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const clickedInside = this.elRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.closeAllMenus();
    }
  }

  openHelp(event: MouseEvent): void {
    event.stopPropagation();
    
    if (this.helpModal) {
      this.helpModal.open();
    } else {
      console.error('Help modal reference not found');
    }
  }

}

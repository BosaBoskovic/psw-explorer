import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { MapPoint, RouteInfo } from 'src/app/shared/map/map.component';
import { PositionService, TouristPositionDto } from '../position.service';
import { GoogleAnalyticsService } from 'ngx-google-analytics';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { WelcomeInstructionsDialogComponent } from './welcome-instructions-dialog.component';
import { SecretUnlockedDialogComponent } from './secret-unlocked-dialog.component';
import { PositionSimulatorDialogComponent } from './position-simulator-dialog.component';
import {
  TourExecutionService, 
  TourExecutionDto, 
  KeyPointDto, 
  PositionDto 
} from '../tour-execution.service';
import { TourReportService } from '../services/tour-report.service';
import { Encounter } from '../../administration/model/encounter.model';
import { EncounterService } from '../../administration/encounter.service';
import { MatDialog } from '@angular/material/dialog';
import { environment } from 'src/env/environment';

@Component({
  selector: 'xp-key-point-display',
  templateUrl: './key-point-display.component.html',
  styleUrls: ['./key-point-display.component.css']
})
export class KeyPointDisplayComponent implements OnInit, OnDestroy {
  
  tourId: number = 0;
  executionId: number = 0;
  execution: TourExecutionDto | null = null;
  touristId: number = 0;
  touristPosition: TouristPositionDto | null = null;
  currentKeyPointIndex: number = 0;
  completedKeyPoints: number[] = [];
  
  routeWaypoints: MapPoint[] = [];
  routeInfo: RouteInfo | null = null;
  
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  isSecretUnlocked: boolean = false;
  isTourCompleted: boolean = false;

  activeEncounter: Encounter | null = null;

  encounterStatus: any = { 
    activeTourists: 0, 
    secondsInsideZone: 0, 
    inRange: false, 
    isCompleted: false
  }; 
  
  private encounterPollSub?: Subscription;

  showReportForm: boolean = false;
  reportReason: string = '';

  private positionSub?: Subscription;

  constructor(
    private gaService: GoogleAnalyticsService,
    private route: ActivatedRoute,
    private router: Router,
    private positionService: PositionService,
    private authService: AuthService,
    private tourExecutionService: TourExecutionService,
    private tourReportService: TourReportService,
    private encounterService: EncounterService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value?.id || 0;
    if (!this.touristId) {
      this.errorMessage = 'User not authenticated';
      return;
    }
    this.route.params.subscribe(params => {
      const id = params['id'] || params['tourId'];
      this.tourId = Number(id);
      if (!this.tourId) {
        this.errorMessage = 'Invalid tour ID';
        return;
      }
      this.startTour();
    });
  }

  ngOnDestroy(): void {
    this.positionSub?.unsubscribe();
    this.encounterPollSub?.unsubscribe();
  }

  canRateTour(): boolean {
    return this.getProgress() >= 35;
  }

  goToReview(): void {
    this.router.navigate(['/tourist/tour-reviews', this.tourId]);
  }

  private startTour(): void {
    this.isLoading = true;
    this.tourExecutionService.start(this.tourId).subscribe({
      next: (data) => {
        this.executionId = data.id;
        this.execution = data;
        this.initCompleted();
        this.isLoading = false;
        
        this.startPositionChecking();

        if (this.completedKeyPoints.length === 0) {
          this.showWelcomeDialog();
        }

        this.gaService.event('start_tour', 'tour_execution', `Tour ID: ${this.tourId}`);
      },
      error: (err) => {
        this.errorMessage = err.error || 'Failed to start tour';
        this.isLoading = false;
      }
    });
  }

  private showWelcomeDialog(): void {
    this.dialog.open(WelcomeInstructionsDialogComponent, {
      width: '600px',
      disableClose: true
    });
  }

  private initCompleted(): void {
    if (!this.execution?.keyPointData) {
      this.completedKeyPoints = [];
      return;
    }
    this.completedKeyPoints = this.execution.keyPointData
      .filter(kp => kp.secretText)
      .map(kp => kp.id);
    
    const idx = this.execution.keyPointData.findIndex(kp => !kp.secretText);
    this.currentKeyPointIndex = idx === -1 ? this.execution.keyPointData.length : idx;
  }

  private startPositionChecking(): void {
    this.fetchPosition();
    this.positionSub = interval(5000).pipe(
      switchMap(() => this.positionService.getPositionByTouristId(this.touristId))
    ).subscribe({
      next: (pos) => {
        this.touristPosition = pos;
        this.updateRoute();
        this.checkProximityLoad();
        this.queryVisit();
      },
      error: (err) => console.error('Position error:', err)
    });
  }

  private fetchPosition(): void {
    this.positionService.getPositionByTouristId(this.touristId).subscribe({
      next: (pos) => {
        this.touristPosition = pos;
        this.updateRoute();
        this.checkProximityLoad();
        this.queryVisit();
      },
      error: () => {}
    });
  }

  private checkProximityLoad(): void {
      const kp = this.getCurrentKeyPoint();
      if (!kp || this.completedKeyPoints.includes(kp.id)) return;

      if (this.isWithinRange()) {
          if (kp.encounterId && !this.activeEncounter) {
              console.log("In range detected! Force loading encounter...");
              this.loadAndHandleEncounter(kp);
          }
      }
  }

  private queryVisit(): void {
    if (!this.touristPosition || this.isCompleted() || !this.executionId) {
      return;
    }
    
    const position: PositionDto = {
      latitude: this.touristPosition.latitude,
      longitude: this.touristPosition.longitude
    };
    
    this.tourExecutionService.queryKeyPointVisit(this.executionId, position).subscribe({
      next: (res) => {
        if (res.isNewVisit && res.keyPointOrdinal) {
          this.handleVisit(res.keyPointOrdinal);
        }
      },
      error: (err) => {
        console.error('queryKeyPointVisit error:', err);
      }
    });
  }

  private handleVisit(ordinal: number): void {
    const kp = this.execution?.keyPointData.find(k => k.ordinalNo === ordinal);
    if (!kp) return;
    
    if (this.completedKeyPoints.includes(kp.id)) return;

    if (kp.encounterId) {
      this.loadAndHandleEncounter(kp);
    } else {
      this.unlockSecret(kp);
    }
  }

  private loadAndHandleEncounter(kp: KeyPointDto): void {
    if (!kp.encounterId) return;
    if (this.activeEncounter && this.activeEncounter.id === kp.encounterId) return;

    this.encounterService.getEncounter(kp.encounterId).subscribe({
      next: (encounter) => {
        this.activeEncounter = encounter;
        this.encounterStatus = { activeTourists: 0, secondsInsideZone: 0, inRange: false, isCompleted: false };
        this.activateEncounterExecution(kp);
      },
      error: (err) => console.error("Failed to load encounter", err)
    });
  }

  private activateEncounterExecution(kp: KeyPointDto) {
    if(!this.activeEncounter || !this.touristPosition) return;

    const dto = {
        latitude: this.touristPosition.latitude,
        longitude: this.touristPosition.longitude
    };

    this.encounterService.activateExecution(this.activeEncounter.id, dto).subscribe({
        next: () => {
            console.log('Encounter activated successfully.');
            this.startEncounterPolling(kp);
        },
        error: (err) => {
            console.log('Encounter not activated yet (too far?). Starting polling anyway (Auto-Activate logic).');
            this.startEncounterPolling(kp);
        }
    });
  }

  private startEncounterPolling(kp: KeyPointDto) {
    if (this.encounterPollSub) {
        this.encounterPollSub.unsubscribe();
    }

    this.encounterPollSub = interval(2000).subscribe(() => {
        if (!this.activeEncounter || !this.touristPosition) return;

        if (this.activeEncounter.type === 'Social') {
            this.encounterService.pingSocialPresence(
                this.activeEncounter.id, 
                this.touristPosition.latitude, 
                this.touristPosition.longitude
            ).subscribe({
               next: status => this.handleEncounterStatus(status, kp),
               error: err => console.error('Social ping failed', err)
            });
        } 
        else if (this.activeEncounter.type === 'Location') {
            this.encounterService.pingLocation(
                this.activeEncounter.id,
                {
                    latitude: this.touristPosition.latitude,
                    longitude: this.touristPosition.longitude,
                    deltaSeconds: 2
                }
            ).subscribe({
                next: status => this.handleEncounterStatus(status, kp),
                error: err => {
                   if(err.status !== 400) console.error('Location ping failed', err);
                }
            });
        }
    });
  }

  private handleEncounterStatus(status: any, kp: KeyPointDto) {
    this.encounterStatus = status;

    if (status.isCompleted) {
        this.encounterPollSub?.unsubscribe();
        this.activeEncounter = null;
        this.encounterStatus = status; 
        
        this.tourExecutionService.getExecutionData(this.executionId).subscribe({
            next: (exec) => {
                this.execution = exec;
                const updatedKp = exec.keyPointData.find(k => k.id === kp.id);
                if (updatedKp) {
                    this.unlockSecret(updatedKp);
                }
            }
        });
    }
  }

  completeMiscEncounter(): void {
    if (!this.activeEncounter) return;
    const kp = this.getCurrentKeyPoint();
    if (!kp) return;

    this.encounterService.completeEncounter(this.activeEncounter.id).subscribe({
        next: () => {
           this.handleEncounterStatus({ isCompleted: true }, kp);
        },
        error: (err) => console.error('Failed to complete misc encounter', err)
    });
  }

  // === METODA ZA PREKID IZAZOVA BEZ OTKLJUČAVANJA ===
  cancelEncounterExecution(): void {
    if (!this.activeEncounter) return;

    // ZOVEMO BACKEND DA OBRIŠE IZ BAZE
    this.encounterService.cancelExecution(this.activeEncounter.id).subscribe({
        next: () => {
            console.log("Encounter deleted from DB via Tour.");

            // Gasimo poling i resetujemo prikaz
            if (this.encounterPollSub) {
                this.encounterPollSub.unsubscribe();
                this.encounterPollSub = undefined;
            }
            this.activeEncounter = null;
            this.encounterStatus = { activeTourists: 0, secondsInsideZone: 0, inRange: false, isCompleted: false };
        },
        error: (err) => {
            console.error("Failed to cancel execution on backend", err);
            // Ipak resetuj frontend da ne blokiraš korisnika
            this.activeEncounter = null; 
        }
    });
  }

  // === METODA ZA SKIP (PREKIDA I OTKLJUČAVA) ===
  skipEncounter(kp: KeyPointDto): void {
      this.cancelEncounterExecution();
      this.unlockSecret(kp);
  }

  getEncounterImage(encounter: any): string {
    if (!encounter || !encounter.imageUrl) return '';
    if (encounter.imageUrl.startsWith('http')) return encounter.imageUrl;

    const baseUrl = environment.apiHost.split('/').slice(0,3).join('/');
    const path = encounter.imageUrl.startsWith('/') ? encounter.imageUrl : '/' + encounter.imageUrl;
    
    return baseUrl + path;
  }


  private unlockSecret(kp: KeyPointDto): void {
    this.gaService.event('checkpoint_reached', 'tour_execution', `Tour ID: ${this.tourId} | KP: ${kp.name}`);

    if (!this.completedKeyPoints.includes(kp.id)) {
        this.completedKeyPoints.push(kp.id);
    }
    this.dialog.closeAll();

    const secretToShow = kp.secretText || 'Secret content unlocked!';
    
    setTimeout(() => {
        const dialogRef = this.dialog.open(SecretUnlockedDialogComponent, {
        width: '650px',
        disableClose: false,
        panelClass: 'secret-unlocked-dialog',
        backdropClass: 'secret-unlocked-backdrop',
        hasBackdrop: true,
        data: {
            keyPointName: kp.name,
            secretText: secretToShow
        }
        });

        dialogRef.afterClosed().subscribe(() => {
        this.currentKeyPointIndex++;
        this.updateRoute();
        this.isSecretUnlocked = true; 
        setTimeout(() => this.isSecretUnlocked = false, 5000); 
        });
    }, 100);
  }

  private updateRoute(): void {
    if (!this.touristPosition || !this.execution?.keyPointData) {
      this.routeWaypoints = [];
      return;
    }
    const userMarker: MapPoint = {
      lat: this.touristPosition.latitude,
      lng: this.touristPosition.longitude,
      label: 'YOU',
      popupText: `Your Location\n${this.touristPosition.latitude.toFixed(5)}, ${this.touristPosition.longitude.toFixed(5)}`,
      markerType: 'user'  
    };
    const keyPointMarkers: MapPoint[] = this.execution.keyPointData.map((kp, index) => {
      let status = '';
      let markerType: 'completed' | 'current' | 'locked' = 'locked';
      if (this.completedKeyPoints.includes(kp.id)) {
        status = 'COMPLETED';
        markerType = 'completed'; 
      } else if (index === this.currentKeyPointIndex) {
        status = 'NEXT DESTINATION';
        markerType = 'current'; 
      } else {
        status = 'LOCKED';
        markerType = 'locked';  
      }
      return {
        lat: kp.latitude,
        lng: kp.longitude,
        label: `${kp.ordinalNo}. ${kp.name}`,
        popupText: `${status}\n${kp.name}`,  
        markerType: markerType
      };
    });
    this.routeWaypoints = [userMarker, ...keyPointMarkers];
  }

  completeTour(): void {
    if (!this.executionId || this.executionId === 0) {
      this.errorMessage = 'Tour execution not started properly. Cannot complete.';
      return;
    }
    this.tourExecutionService.complete(this.executionId).subscribe({
      next: () => {
        this.isTourCompleted = true;
        this.positionSub?.unsubscribe();
        this.encounterPollSub?.unsubscribe();
        this.buildAllKeyPointsMap();
        this.gaService.event('complete_tour', 'tour_execution', `Tour ID: ${this.tourId}`);
      },
      error: () => this.errorMessage = 'Failed to complete tour'
    });
  }

  abandonTour(): void {
    if (!this.executionId || this.executionId === 0) {
      this.errorMessage = 'Tour execution not started properly. Cannot abandon.';
      this.router.navigate(['/tourist/tours-view']);
      return;
    }
    const currentProgress = this.getProgress();
    this.gaService.event('abandon_tour', 'tour_execution', `Progress: ${currentProgress}%`);
    this.tourExecutionService.abandon(this.executionId).subscribe({
      next: () => {
        this.positionSub?.unsubscribe();
        this.encounterPollSub?.unsubscribe();
        if (currentProgress >= 35) {
          const wantToRate = confirm('You have successfully abandoned the tour. Since you have completed more than 35% of the route, you are eligible to rate the tour. Would you like to leave a review now?');
          if (wantToRate) {
            this.router.navigate(['/tourist/tour-reviews', this.tourId]);
          } else {
            this.router.navigate(['/tourist/tours-view']); 
          }
        } else {
          this.router.navigate(['/tourist/tours-view']);
        }
      },
      error: () => this.errorMessage = 'Failed to abandon tour'
    });
  }

  submitReport(): void {
    if (!this.reportReason.trim()) return;
    const report = {
      tourId: this.tourId,
      touristId: this.touristId,
      reportReason: this.reportReason
    };
    this.tourReportService.createReport(report).subscribe({
      next: () => {
        this.successMessage = "Report sent successfully! Our team will review it.";
        this.showReportForm = false;
        this.reportReason = '';
        setTimeout(() => this.successMessage = '', 5000);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      error: (err) => {
        this.errorMessage = "You cannot report this tour at this time.";
        this.showReportForm = false;
        setTimeout(() => this.errorMessage = '', 5000);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  private buildAllKeyPointsMap(): void {
    if (!this.execution?.keyPointData) return;
    this.routeWaypoints = this.execution.keyPointData.map(kp => ({
      lat: kp.latitude,
      lng: kp.longitude,
      label: `${kp.ordinalNo}. ${kp.name}`,
      popupText: kp.description,
      markerType: 'completed' as 'completed' 
    }));
  }

  onRouteCalculated(info: RouteInfo): void {
    this.routeInfo = info;
  }

  getCurrentKeyPoint(): KeyPointDto | null {
    return this.execution?.keyPointData?.[this.currentKeyPointIndex] || null;
  }

  getTotalKeyPoints(): number {
    return this.execution?.keyPointData?.length || 0;
  }

  getProgress(): number {
    const total = this.getTotalKeyPoints();
    return total ? Math.round((this.completedKeyPoints.length / total) * 100) : 0;
  }

  isCompleted(): boolean {
    return this.completedKeyPoints.length >= this.getTotalKeyPoints() && this.getTotalKeyPoints() > 0;
  }

  getProximityThreshold(): number {
    const kp = this.getCurrentKeyPoint();
    return (kp as any)?.proximityThreshold || 200;
  }

  isWithinRange(): boolean {
    const distance = this.getDistanceToKeyPointInMeters();
    return distance <= this.getProximityThreshold();
  }

  private getDistanceToKeyPointInMeters(): number {
    const kp = this.getCurrentKeyPoint();
    if (!this.touristPosition || !kp) return Infinity;
    
    const R = 6371e3;
    const φ1 = this.touristPosition.latitude * Math.PI / 180;
    const φ2 = kp.latitude * Math.PI / 180;
    const Δφ = (kp.latitude - this.touristPosition.latitude) * Math.PI / 180;
    const Δλ = (kp.longitude - this.touristPosition.longitude) * Math.PI / 180;
    
    const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

  getDistanceToKeyPoint(): string {
    const kp = this.getCurrentKeyPoint();
    if (!this.touristPosition || !kp) return 'N/A';
    const d = this.getDistanceToKeyPointInMeters();
    return d < 1000 ? `${Math.round(d)} m` : `${(d/1000).toFixed(2)} km`;
  }

  getRouteDistance(): string {
    return this.routeInfo ? `${(this.routeInfo.distance/1000).toFixed(2)} km` : 'Calculating...';
  }

  getRouteDuration(): string {
    return this.routeInfo ? `${Math.round(this.routeInfo.duration/60)} min` : 'Calculating...';
  }

  openPositionSimulator(): void {
    const dialogRef = this.dialog.open(PositionSimulatorDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      data: {
        touristId: this.touristId,
        currentLat: this.touristPosition?.latitude,
        currentLng: this.touristPosition?.longitude
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.fetchPosition();
      }
    });
  }
}
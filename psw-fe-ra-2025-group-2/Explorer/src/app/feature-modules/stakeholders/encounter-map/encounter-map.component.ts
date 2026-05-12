import { Component, OnDestroy, OnInit } from '@angular/core';
import { interval, Subscription } from 'rxjs';
import { EncounterService, EncounterExecutionStatusDto } from 'src/app/feature-modules/administration/encounter.service';
import { Encounter } from 'src/app/feature-modules/administration/model/encounter.model';
import { environment } from 'src/env/environment';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { PositionService, TouristPositionDto } from '../position.service';

@Component({
  selector: 'xp-encounter-map',
  templateUrl: './encounter-map.component.html',
  styleUrls: ['./encounter-map.component.css']
})
export class EncounterMapComponent implements OnInit, OnDestroy {
  mapObjects: any[] = [];
  encounters: Encounter[] = [];
  selected: Encounter | null = null;

  isActivating = false;
  activatedEncounterId: number | null = null;
  
  isTracking = false;
  status: EncounterExecutionStatusDto | null = null;
  errorMsg: string | null = null;

  isUserInRange = false;

  // SET ZA ČUVANJE ZAVRŠENIH (za checkmark)
  completedEncounterIds: Set<number> = new Set<number>();

  private pingSub?: Subscription;

  constructor(
    private service: EncounterService,
    private authService: AuthService,
    private positionService: PositionService
  ) {}

  ngOnInit(): void {
    this.getActiveEncounters();
  }

  ngOnDestroy(): void {
    this.stopTracking();
  }

  private getTouristId(): number | null {
    const user = this.authService.user$.value;
    return user?.id ?? null;
  }

  private getSimulatedPosition(
    onSuccess: (p: { latitude: number; longitude: number }) => void,
    onError: (msg: string) => void
  ): void {
    const touristId = this.getTouristId();
    if (!touristId) {
      onError('User not authenticated.');
      return;
    }
    this.positionService.getPositionByTouristId(touristId).subscribe({
      next: (p: TouristPositionDto) => onSuccess({ latitude: p.latitude, longitude: p.longitude }),
      error: () => onError('Position not set in simulator. Click on the map to set location.')
    });
  }

  getActiveEncounters(): void {
    this.service.getEncountersMap().subscribe({
      next: (result: Encounter[]) => {
        this.encounters = result;
        this.mapObjects = result.map((e: any) => ({
          lat: e.latitude,
          lng: e.longitude,
          popupText: `<strong>${e.name}</strong><br><em style="font-size: 12px">${e.description}</em>`,
          xp: e.XP,
          id: e.id,
          type: e.type
        }));

        // PROVERAVAMO STATUSE DA BI POPUNILI LISTU CHECKMARKOVIMA
        this.checkAllStatuses();
      },
      error: (err) => console.error('Error fetching encounters:', err)
    });
  }

  private checkAllStatuses(): void {
      this.encounters.forEach(enc => {
          this.service.getExecutionStatus(enc.id).subscribe({
              next: (status) => {
                  if (status.isCompleted) {
                      this.completedEncounterIds.add(enc.id);
                  }
              },
              error: () => { /* Nije aktiviran, sve ok */ }
          });
      });
  }

  // === CANCEL METODA ===
  cancelActivation(): void {
      if (!this.activatedEncounterId) return;

      // ZOVEMO BACKEND DA OBRIŠE IZ BAZE
      this.service.cancelExecution(this.activatedEncounterId).subscribe({
          next: () => {
              console.log("Encounter cancelled and deleted from DB.");
              
              // Resetujemo sve na frontendu
              this.stopTracking();
              this.activatedEncounterId = null;
              this.status = null;
              this.isTracking = false;
              this.isUserInRange = false;
              this.errorMsg = null;
              
              // Osveži mapu (da se sklone eventualni zeleni statusi ako ih je bilo)
              this.getActiveEncounters();
          },
          error: (err) => {
              console.error("Failed to cancel encounter:", err);
              this.errorMsg = "Failed to cancel. Please try again.";
          }
      });
  }

  onMarkerClicked(marker: any): void {
      const encounter = this.encounters.find(e => e.id === marker.id);
      if(encounter) {
          this.selectEncounter(encounter);
      }
  }

  activateSelected(): void {
    if (!this.selected) return;
    
    if (this.isMiscSelected()) {
        if (!this.isUserInRange) {
            alert("You must be within 20m of the location to activate this challenge!");
            this.errorMsg = "Move closer to activate.";
            return;
        }
    }

    this.errorMsg = null;
    this.status = null;
    this.isActivating = true;

    this.getSimulatedPosition(
      (pos) => {
        
        if (this.selected?.type === 'Social') {
             const dist = this.calculateDistance(pos.latitude, pos.longitude, this.selected.latitude, this.selected.longitude);
             const allowedRange = this.selected.range || 20; 

             if (dist > allowedRange) {
                 alert(`You are too far away! You must be within ${allowedRange}m to activate this Social challenge.`);
                 this.errorMsg = `Move closer (within ${allowedRange}m) to activate.`;
                 this.isActivating = false;
                 return; 
             }
        }

        const dto = { latitude: pos.latitude, longitude: pos.longitude };
        this.service.activateExecution(this.selected!.id, dto).subscribe({
          next: () => {
            this.activatedEncounterId = this.selected!.id;
            this.isActivating = false;
            
            if (this.selected?.type === 'Location' || this.selected?.type === 'Social' || this.selected?.type === 'Miscellaneous') {
              this.startTracking();
            }
          },
          error: (err) => {
            this.isActivating = false;
            this.errorMsg = err?.error ?? 'Activation failed.';
          }
        });
      },
      (msg) => {
        this.isActivating = false;
        this.errorMsg = msg;
      }
    );
  }

  private startTracking(): void {
    if (!this.selected) return;
    this.isTracking = true;

    this.pingSub = interval(1000).subscribe(() => {
      this.getSimulatedPosition(
        (pos) => {
          
          if (this.selected?.type === 'Social') {
             this.checkSocialRange(pos.latitude, pos.longitude);
             this.service.pingSocialPresence(this.selected!.id, pos.latitude, pos.longitude)
               .subscribe(this.handlePingResponse());
          } 
          
          else if (this.selected?.type === 'Location') {
             this.service.pingLocation(this.selected!.id, {
                latitude: pos.latitude,
                longitude: pos.longitude,
                deltaSeconds: 2
             }).subscribe(this.handlePingResponse());
          }

          else if (this.selected?.type === 'Miscellaneous') {
             const dist = this.calculateDistance(pos.latitude, pos.longitude, this.selected.latitude, this.selected.longitude);
             this.isUserInRange = dist <= 20;
          }
        },
        (msg) => { this.errorMsg = msg; }
      );
    });
  }

  completeMisc(): void {
      if (!this.selected) return;

      if (!this.isUserInRange) {
          alert("You are not within 20m of the location! Move closer to complete the challenge.");
          this.errorMsg = "You must be within 20m to complete this challenge.";
          return;
      }

      this.service.completeEncounter(this.selected.id).subscribe({
          next: () => {
              alert("✅ Challenge Completed!");
              
              if (!this.status) {
                  this.status = {
                      isCompleted: true,
                      activeTourists: 0,
                      completionTime: new Date().toISOString(),
                      inRange: true,
                      requiredSeconds: 0,
                      secondsInsideZone: 0
                  };
              } else {
                  this.status.isCompleted = true;
              }

              this.stopTracking();
              this.completedEncounterIds.add(this.selected!.id); // Doda ga u set završenih

          },
          error: (err) => {
              console.error(err);
              this.errorMsg = "Failed to complete.";
          }
      });
  }

  selectEncounter(e: Encounter): void {
    this.selected = e;
    this.errorMsg = null;
    this.stopTracking();
    this.status = null;
    this.isUserInRange = false;
    
    this.activatedEncounterId = null;

    this.service.getExecutionStatus(e.id).subscribe({
      next: (s: EncounterExecutionStatusDto) => {
        this.status = s;
        // Ako je započet, setuj ga kao aktivnog
        this.activatedEncounterId = e.id;

        if (s.isCompleted) {
            this.completedEncounterIds.add(e.id);
        } else {
           // Ako nije gotov, nastavi tracking
           this.startTracking(); 
        }
      },
      error: () => {
        this.status = null;
        this.activatedEncounterId = null;
        
        if (this.isMiscSelected()) {
            this.startTracking();
        }
      }
    });
  }

  private handlePingResponse() {
    return {
      next: (s: EncounterExecutionStatusDto) => {
        this.status = s;
        if (s.isCompleted) {
          this.stopTracking();
          this.completedEncounterIds.add(this.selected!.id);
          if (this.selected?.type !== 'Miscellaneous') {
             alert('✅ Challenge Completed!');
          }
        }
      },
      error: (err: any) => console.warn('Ping error:', err)
    };
  }

  private stopTracking(): void {
    if (this.pingSub) {
      this.pingSub.unsubscribe();
      this.pingSub = undefined;
    }
    this.isTracking = false;
  }

  private checkSocialRange(lat: number, lon: number): void {
    if (!this.selected || !this.selected.latitude || !this.selected.longitude || !this.selected.range) return;
    const dist = this.calculateDistance(lat, lon, this.selected.latitude, this.selected.longitude);
    this.isUserInRange = dist <= this.selected.range;
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; 
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  isHiddenLocationSelected(): boolean { return !!this.selected && this.selected.type === 'Location'; }
  isSocialSelected(): boolean { return !!this.selected && this.selected.type === 'Social'; }
  isMiscSelected(): boolean { return !!this.selected && (this.selected.type === 'Miscellaneous' || this.selected.type.toString() === 'Miscellaneous'); }
  
  isCompleted(): boolean { 
      if (this.selected && this.completedEncounterIds.has(this.selected.id)) return true;
      return !!this.status?.isCompleted; 
  }
  
  isActivated(): boolean { return !!this.selected && this.activatedEncounterId === this.selected.id; }
  
  isActivateDisabled(): boolean { 
      if (this.isMiscSelected()) return false; 
      return this.isActivating || this.isActivated() || this.isCompleted(); 
  }

  getActivateButtonText(): string {
    if (this.isCompleted()) return 'Completed';
    if (this.isActivated()) return 'Activated';
    if (this.isActivating) return 'Activating...';
    return 'Activate';
  }

  getActivateButtonClass(): string {
    if (this.isCompleted()) return 'btn-completed';
    if (this.isActivated()) return 'btn-activated';
    return 'btn-activate';
  }
  
  getSelectedImageUrl(): string | null {
    if (!this.selected) return null;
    const s: any = this.selected;
    const path = s.imageUrl ?? s.ImageUrl ?? null;
    if (!path) return null;
    if (typeof path === 'string' && path.startsWith('http')) return path;
    const base = environment.apiHost.replace(/\/api\/?$/, '');
    return base.replace(/\/$/, '') + path;
  }
  
  getProgressPercent(): number {
    if (!this.status || !this.status.requiredSeconds) return 0;
    return Math.min(100, Math.max(0, (this.status.secondsInsideZone / this.status.requiredSeconds) * 100));
  }
}
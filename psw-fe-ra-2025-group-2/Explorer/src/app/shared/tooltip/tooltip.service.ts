import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { TooltipConfig, TooltipState } from './tooltip.model';

@Injectable({
  providedIn: 'root'
})
export class TooltipService {
  private tooltipStateKey = 'explorer_tooltip_state';
  private activeTooltipSubject = new BehaviorSubject<TooltipConfig | null>(null);
  public activeTooltip$: Observable<TooltipConfig | null> = this.activeTooltipSubject.asObservable();

  private tooltipState: TooltipState = {};
  private sessionShownTooltips: Set<string> = new Set();

  constructor() {
    this.loadState();
  }

  private loadState(): void {
    const saved = localStorage.getItem(this.tooltipStateKey);
    if (saved) {
      this.tooltipState = JSON.parse(saved);
    }
  }

  private saveState(): void {
    localStorage.setItem(this.tooltipStateKey, JSON.stringify(this.tooltipState));
  }

  shouldShow(tooltipId: string, tooltipsEnabled: boolean): boolean {
    if (!tooltipsEnabled) return false;
    
    if (this.sessionShownTooltips.has(tooltipId)) {
      return false;
    }
    
    return true;
  }

  show(config: TooltipConfig, userRole?: string): void {
    if(userRole !== 'tourist') return; 
    this.activeTooltipSubject.next(config);
  }

  dismiss(tooltipId: string): void {
    this.sessionShownTooltips.add(tooltipId); // Samo dodaj u sesiju
    this.activeTooltipSubject.next(null);
  }

  dismissAll(): void {
    this.activeTooltipSubject.next(null);
  }

  resetSession(): void {
    this.sessionShownTooltips.clear();
  }

  resetAll(): void {
    this.tooltipState = {};
    this.sessionShownTooltips.clear();
    this.saveState();
  }
}
import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TooltipService } from './tooltip.service';
import { TooltipConfig } from './tooltip.model';
import { Subject, takeUntil } from 'rxjs';
import { trigger, transition, style, animate } from '@angular/animations';

@Component({
  selector: 'xp-tooltip',
  templateUrl: './tooltip.component.html',
  styleUrls: ['./tooltip.component.css'],
  animations: [
    trigger('fadeIn', [
        transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 }))
        ]),
        transition(':leave', [
        animate('200ms ease-in', style({ opacity: 0 }))
        ])
    ]),
    trigger('slideIn', [
        transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-20px) scale(0.95)' }),
        animate('400ms cubic-bezier(0.34, 1.56, 0.64, 1)', 
            style({ opacity: 1, transform: 'translateY(0) scale(1)' }))
        ])
    ])
    ]
})
export class TooltipComponent implements OnInit, OnDestroy {
  @ViewChild('tooltipElement') tooltipElement!: ElementRef;

  currentTooltip: TooltipConfig | null = null;
  isVisible = false;
  position = { top: '0px', left: '0px' };
  
  private destroy$ = new Subject<void>();
  private autoHideTimeout: any;

  constructor(
    private tooltipService: TooltipService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.tooltipService.activeTooltip$
      .pipe(takeUntil(this.destroy$))
      .subscribe(tooltip => {
        if (tooltip) {
          this.showTooltip(tooltip);
        } else {
          this.hideTooltip();
        }
      });
  }

  private showTooltip(config: TooltipConfig): void {
    this.currentTooltip = config;
    
    setTimeout(() => {
      this.calculatePosition(config.target, config.position);
      this.isVisible = true;

      const duration = config.duration || 8000;
      this.autoHideTimeout = setTimeout(() => {
        this.onDismiss();
      }, duration);
    }, 100);
  }

  private calculatePosition(targetSelector: string, position: string): void {
    const targetElement = document.querySelector(targetSelector);
    
    if (!targetElement) {
      console.warn(`Tooltip target not found: ${targetSelector}`);
      this.position = { top: '100px', left: '50%' };
      return;
    }

    const targetRect = targetElement.getBoundingClientRect();
    const tooltipWidth = 360;
    const tooltipHeight = 200;
    const offset = 16;

    let top = 0;
    let left = 0;

    switch (position) {
      case 'bottom':
        top = targetRect.bottom + offset;
        left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
        break;
      case 'top':
        top = targetRect.top - tooltipHeight - offset;
        left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
        break;
      case 'left':
        top = targetRect.top + (targetRect.height / 2) - (tooltipHeight / 2);
        left = targetRect.left - tooltipWidth - offset;
        break;
      case 'right':
        top = targetRect.top + (targetRect.height / 2) - (tooltipHeight / 2);
        left = targetRect.right + offset;
        break;
    }

    const maxLeft = window.innerWidth - tooltipWidth - 20;
    const maxTop = window.innerHeight - tooltipHeight - 20;
    
    left = Math.max(20, Math.min(left, maxLeft));
    top = Math.max(20, Math.min(top, maxTop));

    this.position = {
      top: `${top}px`,
      left: `${left}px`
    };
  }

  private hideTooltip(): void {
    this.isVisible = false;
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
    }
  }

  onDismiss(): void {
    if (this.currentTooltip) {
      this.tooltipService.dismiss(this.currentTooltip.id);
    }
  }

  onAction(): void {
    if (!this.currentTooltip?.actionButton) return;

    const action = this.currentTooltip.actionButton;
    
    if (action.route) {
      this.router.navigate([action.route]);
    }
    
    if (action.action) {
      action.action();
    }

    this.onDismiss();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
    }
  }
}
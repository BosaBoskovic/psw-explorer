import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface SecretDialogData {
  keyPointName: string;
  secretText: string;
}

@Component({
  selector: 'xp-secret-unlocked',
  template: `
    <div class="secret-dialog">
      <div class="celebration-header">
        <div class="icon-circle">
          <mat-icon class="unlock-icon">lock_open</mat-icon>
        </div>
        <h2>Secret Unlocked</h2>
        <p class="keypoint-name">{{ data.keyPointName }}</p>
      </div>
      
      <div class="secret-content">
        <div class="secret-box">
          <p class="secret-text">{{ data.secretText }}</p>
        </div>
      </div>
      
      <div class="dialog-actions">
        <button
          mat-raised-button
          class="continue-btn"
          (click)="close()">
          Continue
        </button>
      </div>
    </div>
  `,
  styles: [`
    /* ===== MATERIAL DIALOG FIX (KLJUČNO) ===== */
    ::ng-deep .mat-dialog-container {
      padding: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
      overflow: visible !important;
    }

    .secret-dialog {
      max-width: 500px;
      background: linear-gradient(135deg, #6B8E23 0%, #556B2F 100%);
      color: white;
      overflow: hidden;
      animation: dialogEnter 0.35s ease-out;
    }

    .celebration-header {
      padding: 40px 30px 30px;
      text-align: center;
    }

    .icon-circle {
      width: 80px;
      height: 80px;
      margin: 0 auto 20px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      animation: pulse-ring 2s ease-in-out infinite;
    }

    .unlock-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #F0E68C;
      animation: unlock 0.6s ease-out;
    }

    h2 {
      font-size: 1.8rem;
      margin: 0 0 12px;
      font-weight: 500;
    }

    .keypoint-name {
      font-size: 1.1rem;
      margin: 0;
      opacity: 0.95;
      font-weight: 300;
    }

    .secret-content {
      padding: 0 30px 30px;
    }

    .secret-box {
      background: white;
      color: #2F4F2F;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .secret-text {
      font-size: 1.05rem;
      line-height: 1.6;
      margin: 0;
      white-space: pre-line;
      font-weight: 400;
    }

    .dialog-actions {
      padding: 0 30px 30px;
      text-align: center;
    }

    .continue-btn {
      min-width: 180px;
      padding: 10px 32px !important;
      font-size: 1rem !important;
      font-weight: 500 !important;
      border-radius: 8px !important;
      background-color: #F0E68C !important;
      color: #2F4F2F !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2) !important;
      transition: all 0.3s ease !important;
    }

    .continue-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.3) !important;
    }

    @keyframes unlock {
      0% { transform: rotate(-20deg) scale(0.8); opacity: 0; }
      50% { transform: rotate(5deg) scale(1.1); }
      100% { transform: rotate(0) scale(1); opacity: 1; }
    }

    @keyframes pulse-ring {
      0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.4); }
      50% { box-shadow: 0 0 0 20px rgba(255,255,255,0); }
    }

    @keyframes dialogEnter {
      from { transform: scale(0.9); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `]
})
export class SecretUnlockedDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<SecretUnlockedDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SecretDialogData
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}

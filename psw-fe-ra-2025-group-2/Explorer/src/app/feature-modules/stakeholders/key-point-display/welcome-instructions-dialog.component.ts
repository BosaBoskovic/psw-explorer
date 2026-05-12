import { Component } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'xp-welcome-instructions',
  template: `
    <div class="welcome-dialog">
      <h2 mat-dialog-title>
        <mat-icon class="welcome-icon">explore</mat-icon>
        Welcome to the tour!
      </h2>
      
      <mat-dialog-content>
        <div class="instruction-section">
          <mat-icon>location_on</mat-icon>
          <div>
            <h3>Track your location</h3>
            <p>Your position is automatically checked every 10 seconds.</p>
          </div>
        </div>
        
        <div class="instruction-section">
          <mat-icon>navigation</mat-icon>
          <div>
            <h3>Follow the route</h3>
            <p>The blue line on the map shows the shortest route to the next key point.</p>
          </div>
        </div>
        
        <div class="instruction-section">
          <mat-icon>lock_open</mat-icon>
          <div>
            <h3>Unlock secrets</h3>
            <p>When you get close to a key point (within 100 meters), the secret is automatically unlocked.</p>
          </div>
        </div>
        
        <div class="instruction-section">
          <mat-icon>emoji_events</mat-icon>
          <div>
            <h3>Complete the tour</h3>
            <p>Visit all key points to complete the tour and leave a review.</p>
          </div>
        </div>
      </mat-dialog-content>
      
      <mat-dialog-actions align="end">
        <button mat-raised-button (click)="onStart()">
          <mat-icon>check</mat-icon> I understand, start the tour!
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .welcome-dialog {
      max-width: 600px;
      background: linear-gradient(135deg, #1F3A2C 0%, #2F4B3A 100%);
      padding: 20px;
    }
    
    h2 {
      color: white;
    }
    
    .welcome-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #E8D68A;
      vertical-align: middle;
      margin-right: 10px;
    }
    
    .instruction-section {
      display: flex;
      gap: 16px;
      margin-bottom: 24px;
      align-items: flex-start;
    }
    
    .instruction-section mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      margin-top: 4px;
      color: #E8D68A;
    }
    
    .instruction-section h3 {
      margin: 0 0 8px 0;
      font-size: 16px;
      font-weight: 600;
      color: white;
    }
    
    .instruction-section p {
      margin: 0;
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      line-height: 1.5;
    }
    
    button {
      background-color: #C46332 !important;
      color: white !important;
    }
    
    button:hover {
      background-color: #A64826 !important;
    }
  `]
})
export class WelcomeInstructionsDialogComponent {
  constructor(private dialogRef: MatDialogRef<WelcomeInstructionsDialogComponent>) {}
  
  onStart(): void {
    this.dialogRef.close(true);
  }
}
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface EncounterDialogData {
  keyPointName: string;
  encounterName: string;
  encounterDescription: string;
  encounterType: string;
  isRequired: boolean;
}

@Component({
  selector: 'xp-encounter-challenge-dialog',
  templateUrl: './challenge-dialog-component.html', 
  styleUrls: ['./challenge-dialog-component.css']   
})
export class EncounterChallengeDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<EncounterChallengeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EncounterDialogData
  ) {}

  onComplete(): void {
    this.dialogRef.close({ completed: true });
  }

  onCancel(): void {
    this.dialogRef.close({ completed: false }); 
  }

  formatType(type: string): string {
    const typeMap: { [key: string]: string } = {
      'SOCIAL': 'Social',
      'LOCATION': 'Location',
      'MISC': 'Miscellaneous'
    };
    return typeMap[type] || type;
  }
}
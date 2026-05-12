import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

export interface RejectDialogData {
  keyPointName: string;
}

@Component({
  selector: 'app-reject-dialog',
  templateUrl: './reject-dialog.component.html',
  styleUrls: ['./reject-dialog.component.css']
})
export class RejectDialogComponent {
  rejectForm: FormGroup;

  constructor(
    public dialogRef: MatDialogRef<RejectDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RejectDialogData,
    private fb: FormBuilder
  ) {
    this.rejectForm = this.fb.group({
      reason: ['', [Validators.maxLength(500)]]
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onReject(): void {
    if (this.rejectForm.valid) {
      const reason = this.rejectForm.value.reason?.trim() || undefined;
      this.dialogRef.close(reason);
    }
  }

  getRemainingCharacters(): number {
    const currentLength = this.rejectForm.value.reason?.length || 0;
    return 500 - currentLength;
  }
}

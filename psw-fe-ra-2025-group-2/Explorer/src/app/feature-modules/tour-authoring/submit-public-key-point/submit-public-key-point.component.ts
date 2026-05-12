import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PublicKeyPointService } from '../services/public-key-point.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-submit-public-key-point',
  templateUrl: './submit-public-key-point.component.html',
  styleUrls: ['./submit-public-key-point.component.css']
})
export class SubmitPublicKeyPointComponent implements OnInit {
  @Input() tourId!: number;
  @Input() ordinalNo!: number;
  @Input() keyPointName: string = '';

  submitForm!: FormGroup;
  isSubmitting = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private publicKeyPointService: PublicKeyPointService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.submitForm = this.fb.group({
      suggestForPublic: [false]
    });
  }

  onSubmit(): void {
    if (!this.submitForm.value.suggestForPublic) {
      return;
    }

    if (!this.tourId || !this.ordinalNo) {
      this.errorMessage = 'Tour ID i Ordinal Number su obavezni.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      tourId: this.tourId,
      ordinalNo: this.ordinalNo
    };

    this.publicKeyPointService.submitKeyPointRequest(request).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        this.successMessage = `Zahtev za ključnu tačku "${this.keyPointName}" je uspešno poslat na odobrenje!`;
        this.submitForm.patchValue({ suggestForPublic: false });
        
        this.notificationService.refreshUnreadCount();
        
        setTimeout(() => {
          this.successMessage = '';
        }, 5000);
      },
      error: (error) => {
        this.isSubmitting = false;
        
        if (error.error?.error) {
          this.errorMessage = error.error.error;
        } else if (error.status === 400) {
          this.errorMessage = 'A request for this keypoint has already been submitted.';
        } else if (error.status === 500) {
          this.errorMessage = 'Server error. Try again.';
        } else {
          this.errorMessage = 'An error occurred while sending the request.';
        }
      }
    });
  }

  get suggestForPublic() {
    return this.submitForm.get('suggestForPublic');
  }
}

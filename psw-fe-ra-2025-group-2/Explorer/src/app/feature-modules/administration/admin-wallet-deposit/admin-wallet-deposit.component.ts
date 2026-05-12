import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WalletService } from '../wallet.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { environment } from 'src/env/environment'; 


@Component({
  selector: 'app-admin-wallet-deposit',
  templateUrl: './admin-wallet-deposit.component.html',
  styleUrls: ['./admin-wallet-deposit.component.css']
})
export class AdminWalletDepositComponent implements OnInit {
  depositForm: FormGroup;
  loading: boolean = false;
  availableTourists: { id: number; username: string }[] = [];
  loadingTourists: boolean = false;
  selectedTouristId: number = 0;



  constructor(
    private fb: FormBuilder,
    private walletService: WalletService,
    private snackBar: MatSnackBar,
  ) {
    this.depositForm = this.fb.group({
      touristId: ['', [Validators.required, Validators.min(-100)]],
      amount: ['', [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {this.loadAvailableTourists();}

  loadAvailableTourists(): void {
    this.loadingTourists = true;
  
    this.walletService.getTourists().subscribe({
      next: (tourists) => {
        this.availableTourists = tourists;
        this.loadingTourists = false;
      },
      error: (err) => {
        console.error('Error loading tourists:', err);
        this.loadingTourists = false;
      }
    });
  }
  

  onSubmit(): void {
    if (this.depositForm.invalid) {
      this.snackBar.open('Please fill in all fields correctly', 'Close', { 
        duration: 3000 
      });
      return;
    }
  
    this.loading = true;
    const { touristId, amount } = this.depositForm.value;
  
    console.log('🔍 Sending deposit request:', { touristId, amount });
    console.log('🔍 URL will be:', `${environment.apiHost}wallet/${touristId}/deposit`);
  
    this.walletService.adminDeposit(touristId, amount).subscribe({
      next: (response) => {
        console.log(' Success response:', response);
        this.snackBar.open(
          ` Successfully deposited ${amount} AC to tourist`, 
          'Close', 
          { 
            duration: 5000,
            panelClass: ['success-snackbar']
          }
        );
        this.depositForm.reset();
        this.loading = false;
      },
      error: (err) => {
        console.error(' Full error object:', err);
        console.error(' Error status:', err.status);
        console.error(' Error message:', err.error);
        
        this.snackBar.open(
          ` Failed: ${err.error || 'Please check Tourist ID'}`, 
          'Close', 
          { 
            duration: 4000,
            panelClass: ['error-snackbar']
          }
        );
        this.loading = false;
      }
    });
  }

  // Helper getters for form validation
  get touristId() {
    return this.depositForm.get('touristId');
  }

  get amount() {
    return this.depositForm.get('amount');
  }
}
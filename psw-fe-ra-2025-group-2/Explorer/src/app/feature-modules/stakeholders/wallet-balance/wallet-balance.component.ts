import { Component, OnInit } from '@angular/core';
import { WalletService } from '../../administration/wallet.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-wallet-balance',
  templateUrl: './wallet-balance.component.html',
  styleUrls: ['./wallet-balance.component.css']
})
export class WalletBalanceComponent implements OnInit {
  balance: number = 0;
  loading: boolean = true;
  error: string = '';

  constructor(
    private walletService: WalletService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadBalance();
  }

  loadBalance(): void {
    this.loading = true;
    this.error = '';
    
    this.walletService.getBalance().subscribe({
      next: (balance: number) => {
        this.balance = balance;
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Error loading balance:', err);
        this.error = 'Failed to load wallet balance. Please try again.';
        this.loading = false;
        
        this.snackBar.open(
          '❌ Could not load wallet balance', 
          'Close', 
          { duration: 3000 }
        );
      }
    });
  }

  refreshBalance(): void {
    this.snackBar.open('🔄 Refreshing balance...', 'Close', { duration: 1000 });
    this.loadBalance();
  }
}
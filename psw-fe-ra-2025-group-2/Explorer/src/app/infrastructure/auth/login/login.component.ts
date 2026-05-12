import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../auth.service';
import { Router } from '@angular/router';
import { Login } from '../model/login.model';
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  hasError: boolean = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private gaService: GoogleAnalyticsService
  ) {}

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required]),
  });

  login(): void {
    this.hasError = false;

    const login: Login = {
      username: this.loginForm.value.username || "",
      password: this.loginForm.value.password || "",
    };

    if (this.loginForm.valid) {
      this.authService.login(login).subscribe({
        next: () => {
          this.gaService.event('login', 'authentication', 'User Logged In');
          this.router.navigate(['/']);
        },
        error: (err) => {
          this.hasError = true;
        }
      });
    }
  }
}
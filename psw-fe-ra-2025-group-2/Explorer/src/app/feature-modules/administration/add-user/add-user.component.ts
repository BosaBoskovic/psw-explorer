import { Component } from '@angular/core';
import { AdminUserService, AccountRegistrationDto } from '../admin-user.service';
import { Router } from '@angular/router';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent {

  form: AccountRegistrationDto = {
    username: '',
    password: '',
    email: '',
    role: 'Administrator',
    name: '',
    surname: ''
  };

  constructor(
    private adminService: AdminUserService,
    private router: Router,

    private gaService: GoogleAnalyticsService
  ) {}

  create() {
    this.adminService.createAccount(this.form).subscribe({
      next: () => {
        this.gaService.event('create_user', 'admin_action', `Role: ${this.form.role}`);
        alert('User created successfully.');
        this.router.navigate(['administration/users']);
      },
      error: (err) => {
        if (err.status === 200) {
            this.gaService.event('create_user', 'admin_action', `Role: ${this.form.role}`);
            alert('User created successfully.');
            this.router.navigate(['administration/users']);
            return;
        }
        console.error(err);
        const message = err.error?.message || err.error || 'An error occurred';
        alert(message);
      }
    });
  }
}

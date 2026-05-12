import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminUserService, AdminUserInfoDto } from '../admin-user.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {

  users: AdminUserInfoDto[] = [];
  constructor(private router: Router, 
              private adminService: AdminUserService,
              private gaService: GoogleAnalyticsService
  ) { }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.adminService.getUsers().subscribe(res => {
      this.users = res.results;
    });
  }

  blockUser(username: string) {
    this.adminService.blockUser(username).subscribe(() => {
      this.gaService.event('block_user', 'admin_users', `User: ${username}`);
    });
    this.users = this.users.map(u => u.username === username ? { ...u, isActive: false } : u);
  }
  unblockUser(username: string) {
    this.adminService.unblockUser(username).subscribe(() => {
      this.gaService.event('unblock_user', 'admin_users', `User: ${username}`);
    });
    this.users = this.users.map(u => u.username === username ? { ...u, isActive: true } : u);
  }

  gotoAddUser() {
    this.gaService.event('navigate_add_user', 'navigation', 'Admin went to Add User');
    this.router.navigate(['administration/users/new']);
  }
}

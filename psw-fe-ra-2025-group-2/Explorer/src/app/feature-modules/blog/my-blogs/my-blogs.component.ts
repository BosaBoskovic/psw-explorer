import { Component, OnInit, OnDestroy } from '@angular/core';
import { BlogService } from '../blog.service';
import { BlogPost, BlogState } from '../model/blog.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { Subscription } from 'rxjs';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-my-blogs',
  templateUrl: './my-blogs.component.html',
  styleUrls: ['./my-blogs.component.css']
})
export class MyBlogsComponent implements OnInit, OnDestroy {
  myBlogs: BlogPost[] = [];
  otherBlogs: BlogPost[] = [];
  currentUserId: number = 0;
  
  private userSub!: Subscription;
  selectedFilter: string = 'all';
  
  BlogState = BlogState;

  constructor(
    private blogService: BlogService,
    private authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.authService.checkIfUserExists();
    this.userSub = this.authService.user$.subscribe(currentUser => {
      if (currentUser && currentUser.id !== 0) {
        this.currentUserId = currentUser.id;
        this.loadAllBlogs();
      }
    });
  }

  setFilter(filter: string): void {
    this.selectedFilter = filter;
    this.gaService.event('filter_blogs', 'navigation', filter);
  }

  onCreateClick(): void {
    this.gaService.event('navigate_create_blog', 'navigation', 'User clicked Create Blog');
  }

  private loadAllBlogs() {
    this.blogService.getAllBlogs().subscribe({
      next: blogs => {
        this.myBlogs = blogs.filter(b => b.authorId === this.currentUserId);
        this.otherBlogs = blogs.filter(b => 
          b.authorId !== this.currentUserId && 
          (b.state === BlogState.Published || 
           b.state === BlogState.Active || 
           b.state === BlogState.Famous || 
           b.state === BlogState.Archived)
        );
      },
      error: err => console.error('Error loading blogs:', err)
    });
  }

  get filteredBlogs(): BlogPost[] {
    let blogs: BlogPost[] = [];
    
    // Filter po korisniku
    if (this.selectedFilter === 'my') {
      blogs = [...this.myBlogs];
    } else if (this.selectedFilter === 'others') {
      blogs = [...this.otherBlogs];
    }else if(this.selectedFilter == 'draft'){
      blogs = this.myBlogs.filter(b => b.state === BlogState.Draft);
    } else if (this.selectedFilter === 'active') {
      // NOVO - Prikaži samo Active blogove
      blogs = [...this.myBlogs, ...this.otherBlogs].filter(b => b.state === BlogState.Active);
    } else if (this.selectedFilter === 'popular') {
      // NOVO - Prikaži samo Popular (Famous) blogove
      blogs = [...this.myBlogs, ...this.otherBlogs].filter(b => b.state === BlogState.Famous);
    } else {
      blogs = [...this.myBlogs, ...this.otherBlogs];
    }
    
    // Sortiranje
    if (this.selectedFilter === 'popular') {
      // Za Popular, sortiraj po score-u (najviše prvo)
      return blogs.sort((a, b) => b.score - a.score);
    } else if (this.selectedFilter === 'active') {
      // Za Active, sortiraj po najnovijim (možeš promeniti logiku)
      return blogs.sort((a, b) => 
        new Date(b.updatedAt || b.createdAt).getTime() - 
        new Date(a.updatedAt || a.createdAt).getTime()
      );
    } else if (this.selectedFilter === 'draft') {
      // Draft – najnoviji prvi
      return blogs.sort((a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
      );
    
    }
    else {
      // Default sortiranje po datumu kreiranja
      return blogs.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }
  }

  onBlogUpdated(): void {
    this.loadAllBlogs();
  }

  ngOnDestroy(): void {
    this.userSub?.unsubscribe();
  }
}
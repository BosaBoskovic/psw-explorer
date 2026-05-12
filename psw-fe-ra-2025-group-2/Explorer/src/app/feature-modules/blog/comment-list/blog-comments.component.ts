import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentService } from '../comment.service';
import { Comment } from '../model/comment.model';
import { BlogService } from '../blog.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

export interface BlogImage {
  url: string;
}

export enum BlogState {
  Draft = 0,
  Published = 1,
  Active = 2,
  Famous = 3,
  Closed = 4,
  Archived = 5
}

export interface BlogPost {
  id: number;
  title: string;
  description: string;
  createdAt: string; // ISO string
  updatedAt?: string;
  authorId: number;
  //images?: BlogImage[];
  imageUrls?: string[];

  state: BlogState;
  score: number;
  upvoteCount: number;
  downvoteCount: number;
  userVote?: number | null;// 1 = upvote, -1 = downvote, null = no vote
}

export interface VoteResult {
  score: number;
  upvoteCount: number;
  downvoteCount: number;
  userVote?: number | null;
}

import { interval, Subscription } from 'rxjs';
import { jwtDecode } from 'jwt-decode';

interface CommentWithTimer extends Comment {
  remainingTime?: string;
  showTimer?: boolean;
  canEdit?: boolean;
}

@Component({
  selector: 'app-blog-comments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blog-comments.component.html',
  styleUrls: ['./blog-comments.component.css']
})
export class BlogCommentsComponent implements OnInit, OnDestroy {
  blogId: number = 0;
  comments: CommentWithTimer[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  currentUserId: number = 0;
  
  newCommentText: string = '';
  isSubmitting: boolean = false;
  
  // NOVO - za edit modal
  showEditModal: boolean = false;
  editingComment: CommentWithTimer | null = null;
  editText: string = '';
  isUpdating: boolean = false;
  
  private timerSubscription?: Subscription;
  blogLoaded: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private commentService: CommentService,
    private blogService: BlogService,
    private gaService: GoogleAnalyticsService
  ) {}
  blogState?: number;
  BlogState = BlogState;

  ngOnInit(): void {
    this.blogId = Number(this.route.snapshot.paramMap.get('id'));
    this.getCurrentUserId();
    this.loadComments();
    const nav = this.router.getCurrentNavigation();
    this.blogService.getBlogById(this.blogId).subscribe({
      next: (blog) => {
          this.blogState = blog.state;
          this.blogLoaded = true; // ← flag postavljen
      },
      error: (err) => {
          console.error('Failed to load blog:', err);
          this.errorMessage = 'Failed to load blog data.';
          this.blogLoaded = true; // flag i u slučaju greške
      }
    });
    

    
    this.timerSubscription = interval(1000).subscribe(() => {
      this.updateTimers();
    });
  }

getCurrentUserId() {
  try {
    // IZMENA: 'access-token' umesto 'user'
    const token = localStorage.getItem('access-token'); // ← OVDE!
    
    if (!token) {
      console.error('❌ No token found');
      return;
    }
    
    console.log('Token found');
    
    // Dekoduj token
    const parts = token.split('.');
    const payload = JSON.parse(atob(parts[1]));
    console.log('Token payload:', payload);
    
    const userId = payload.id || payload.sub || payload.userId || payload.personId;
    console.log('User ID from payload:', userId);
    
    this.currentUserId = parseInt(userId, 10);
    console.log('currentUserId set to:', this.currentUserId);
    
  } catch (error) {
    console.error('Error decoding token:', error);
  }
} 


  ngOnDestroy(): void {
    if (this.timerSubscription) {
      this.timerSubscription.unsubscribe();
    }
  }

  loadComments() {
  this.isLoading = true;
  this.errorMessage = '';

  this.commentService.getCommentsByBlogPostId(this.blogId).subscribe({
    next: (comments) => {
      this.comments = comments;
      this.updateTimers();
      this.isLoading = false;
      
      console.log('Comments loaded:', comments);
      console.log('My userId:', this.currentUserId, typeof this.currentUserId);
      
      // DEBUG: Proveri svaki komentar
      comments.forEach(c => {
        console.log(`Comment ${c.id}: userId=${c.userId} (${typeof c.userId}), match=${c.userId === this.currentUserId}`);
      });
    },
    error: (err) => {
      console.error('Error loading comments:', err);
      this.errorMessage = 'Failed to load comments.';
      this.isLoading = false;
    }
  });
}

  updateTimers() {
    this.comments.forEach(comment => {
      const createdAt = new Date(comment.createdAt);
      const now = new Date();
      const elapsed = now.getTime() - createdAt.getTime();
      const fifteenMinutes = 15 * 60 * 1000;
      const remaining = fifteenMinutes - elapsed;

      if (remaining > 0) {
        const minutes = Math.floor(remaining / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);
        comment.remainingTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        comment.showTimer = true;
        comment.canEdit = true;
      } else {
        comment.showTimer = false;
        comment.canEdit = false;
      }
    });
  }

  isMyComment(comment: CommentWithTimer): boolean {
    const isMine = comment.userId === this.currentUserId;
    console.log(`Comment ${comment.id}: userId=${comment.userId}, currentUserId=${this.currentUserId}, mine=${isMine}`);
    return isMine;
  }
  canModifyComments(): boolean {
    return this.blogState !== BlogState.Closed;
  }
  

  editComment(comment: CommentWithTimer) {
    if (!comment.canEdit) {
    alert('Time limit expired! You can only edit within 15 minutes.');
    return;
  }

   
  
    this.editingComment = comment;
    this.editText = comment.text;
    this.showEditModal = true;
  }


  closeEditModal() {
    this.showEditModal = false;
    this.editingComment = null;
    this.editText = '';
  }

  submitEdit() {
  if (!this.editingComment) return;

  if (!this.editText.trim()) {
    alert('Comment cannot be empty!');
    return;
  }

  if (this.editText.length > 1000) {
    alert('Comment cannot exceed 1000 characters!');
    return;
  }

  if (this.editText.trim() === this.editingComment.text) {
    this.closeEditModal();
    return;
  }

  this.isUpdating = true;

  const updateDto = {
    text: this.editText.trim(),
    userName: this.editingComment.userName // ← DODAJ OVO
  };

  this.commentService.updateComment(this.editingComment.id, updateDto).subscribe({
    next: (updatedComment) => {
      this.gaService.event('edit_comment', 'engagement', `Blog ID: ${this.blogId}`);
      console.log('Comment updated:', updatedComment);
      this.closeEditModal();
      this.loadComments();
      this.isUpdating = false;
    },
    error: (err) => {
      console.error('Error updating comment:', err);
      alert('You cannot edit someone else\'s comment!');
      this.isUpdating = false;
    }
  });
}

  deleteComment(comment: CommentWithTimer) {
    if (!comment.canEdit) return;
    
    if (confirm('Are you sure you want to delete this comment?')) {
      this.commentService.deleteComment(comment.id).subscribe({
        next: () => {
          this.gaService.event('delete_comment', 'engagement', `Blog ID: ${this.blogId}`);
          this.loadComments();
        },
        error: (err) => {
          console.error('Error deleting comment:', err);
          alert('You cannot delete someone else\'s comment!');
        }
      });
    }
  }

  submitComment() {
  // Proveri da li je blog Closed ILI Archived
  if (this.blogState === BlogState.Closed || this.blogState === BlogState.Archived) {
    alert('You cannot comment on a closed or archived blog!');
    return;
  }
  
  if (!this.newCommentText.trim()) {
    alert('Comment cannot be empty!');
    return;
  }

  if (this.newCommentText.length > 1000) {
    alert('Comment cannot exceed 1000 characters!');
    return;
  }

  this.isSubmitting = true;

  const newComment = {
    blogPostId: this.blogId,
    text: this.newCommentText.trim(),
    userName: 'Current User'
  };

  this.commentService.createComment(newComment).subscribe({
    next: (comment) => {
      this.gaService.event('post_comment', 'engagement', `Blog ID: ${this.blogId}`);
      console.log('Comment created:', comment);
      this.newCommentText = '';
      this.loadComments();
      this.isSubmitting = false;
    },
    error: (err) => {
      console.error('Error:', err);
      alert(`Failed to create comment: ${err.error?.title || 'Unknown error'}`);
      this.isSubmitting = false;
    }
  });
}

  goBack() {
    this.router.navigate(['/my-blogs']);
  }
}
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { marked } from 'marked';
import { BlogPost, BlogState } from '../../model/blog.model'; // putanja proveri
import { Router } from '@angular/router'; // ← MORA OVO
import DOMPurify from 'dompurify';
import { BlogService } from '../../blog.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { CommentService } from '../../comment.service';

@Component({
  selector: 'app-blog-item',
  templateUrl: './blog-item.component.html',
  styleUrls: ['./blog-item.component.css']
})
export class BlogItemComponent implements OnInit {
  @Input() blog!: BlogPost;  
  @Input() showActions: boolean = true; //Da li prikazazi akcije(edit, published, arhived)
  @Output() blogUpdated = new EventEmitter<void>();

  htmlContent!: SafeHtml;
  currentUserId: number = 0;
  BlogState = BlogState;

  constructor(
    private sanitizer: DomSanitizer,
    private blogService: BlogService,
    private router: Router,
    private authService: AuthService,
    private commentService: CommentService
  ) {}

  ngOnInit(): void {
    this.renderMarkdown();
    this.authService.user$.subscribe(user => {
      if(user) { this.currentUserId = user.id;}
    });
  }
  
  private async renderMarkdown() {
    if (!this.blog) return;
    const html = await marked.parse(this.blog.description);
    const clean = DOMPurify.sanitize(html);
    this.htmlContent = this.sanitizer.bypassSecurityTrustHtml(clean);
  }

  //Za status
  get statusLabel(): string{
    switch(this.blog.state){
      case BlogState.Draft: return 'Draft';
      case BlogState.Published: return 'Published';
      case BlogState.Archived: return 'Archived';
        case BlogState.Active: return 'Active';
      case BlogState.Famous: return 'Popular';
      case BlogState.Closed: return 'Closed';
      default: return 'Unknown';
    }
  }

  get statusClass():string{
    switch(this.blog.state) {
      case BlogState.Draft: return 'status-draft';
      case BlogState.Published: return 'status-published';
      case BlogState.Archived: return 'status-archived';
      case BlogState.Active: return 'status-active';
      case BlogState.Famous: return 'status-famous';
      case BlogState.Closed: return 'status-closed';
      default: return '';
    }
  }

  //Za dozvole
  get isAuthor(): boolean {
    return this.blog.authorId === this.currentUserId;
  }

  get canEdit(): boolean {
      return (
      this.isAuthor &&
      (
        this.blog.state === BlogState.Draft ||
        this.blog.state === BlogState.Published ||
        this.blog.state === BlogState.Active ||
        this.blog.state === BlogState.Famous
      )
    );
    }
  get canPublish(): boolean {
    return this.isAuthor && this.blog.state === BlogState.Draft;
  }

  get canArchive(): boolean {
    return this.isAuthor && this.blog.state === BlogState.Published;
  }

  get canVote(): boolean {
       return (
      this.blog.state === BlogState.Published ||
      this.blog.state === BlogState.Active ||
      this.blog.state === BlogState.Famous
    );
  }
  //Za prikaz
  publishBlog(): void {
    if (!confirm('Are you sure you want to publish this blog?')) return;
    
    this.blogService.publishBlog(this.blog.id).subscribe({
      next: () => {
        alert('Blog published successfully!');
        this.blogUpdated.emit();
      },
      error: (err) => {
        console.error('Error publishing blog:', err);
        alert('Failed to publish blog.');
      }
    });
  }

  archiveBlog(): void {
    if (!confirm('Are you sure you want to archive this blog? It will become read-only.')) return;
    
    this.blogService.archiveBlog(this.blog.id).subscribe({
      next: () => {
        alert('Blog archived successfully!');
        this.blogUpdated.emit();
      },
      error: (err) => {
        console.error('Error archiving blog:', err);
        alert('Failed to archive blog.');
      }
    });
  }

  //Glasanje

  upvote(): void {
    if (this.blog.userVote === 1) {
      // Ako je već upvote, ukloni glas
      this.removeVote();
    } else {
      // Inače dodaj upvote
      this.blogService.vote(this.blog.id, 1).subscribe({
        next: (result) => {
          this.updateVoteData(result);
        },
        error: (err) => console.error('Error voting:', err)
      });
    }
  }

  downvote(): void {
    if (this.blog.userVote === -1) {
      // Ako je već downvote, ukloni glas
      this.removeVote();
    } else {
      // Inače dodaj downvote
      this.blogService.vote(this.blog.id, -1).subscribe({
        next: (result) => {
          this.updateVoteData(result);
        },
        error: (err) => console.error('Error voting:', err)
      });
    }
  }

  private removeVote(): void {
    this.blogService.removeVote(this.blog.id).subscribe({
      next: (result) => {
        this.updateVoteData(result);
      },
      error: (err) => console.error('Error removing vote:', err)
    });
  }

  private updateVoteData(result: any): void {
    this.blog.score = result.score;
    this.blog.upvoteCount = result.upvoteCount;
    this.blog.downvoteCount = result.downvoteCount;
    this.blog.userVote = result.userVote;
  }
  
  // Navigacija na comments stranicu uz proveru da li ima komentara
  viewComments() {
    this.commentService.getCommentsByBlogPostId(this.blog.id).subscribe({
      next: (comments) => {
        // Navigacija na stranicu komentara, ona već prikazuje poruku ako nema komentara
        this.router.navigate(['/blog', this.blog.id, 'comments']);
      },
      error: (err) => {
        // U slučaju greške, ipak navigiraj na stranicu komentara
        this.router.navigate(['/blog', this.blog.id, 'comments']);
      }
    });
  }
  
  get canViewComments(): boolean {
  // Komentari se prikazuju samo ako blog nije Draft ili Archived
  return this.blog.state !== BlogState.Draft;
}


}



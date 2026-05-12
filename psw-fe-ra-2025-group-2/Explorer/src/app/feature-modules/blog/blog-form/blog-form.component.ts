import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { BlogService } from '../blog.service';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { BlogPost, BlogState } from '../model/blog.model';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-blog-form',
  templateUrl: './blog-form.component.html',
  styleUrls: ['./blog-form.component.css']
})
export class BlogFormComponent implements OnInit {
  blogForm = new FormGroup({
    title: new FormControl('', Validators.required),
    description: new FormControl('', Validators.required),
    imageUrls: new FormControl<string[]>([]),
  });

  blogId?: number;      // ID bloga za edit
  blog?: BlogPost;      // Trenutni blog koji se edituje
  isPublished: boolean = false;
  isActive: boolean = false;
  isDragging: boolean = false; 

  constructor(
    private blogService: BlogService,
    private router: Router,
    private authService: AuthService,
    private route: ActivatedRoute,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.blogId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.blogId) {
      this.loadBlog(this.blogId);
    }
  }

  /*private loadBlog(id: number) {
    this.blogService.getBlogById(id).subscribe({
      next: blog => {
        this.blog = blog;
        this.blogForm.patchValue({
          title: blog.title,
          description: blog.description,
          imageUrls: blog.images?.map(i => i.url) || []
        });
      },
      error: err => console.error('Error loading blog:', err)
    });
  }*/

 /*private loadBlog(id: number) {
    this.blogService.getBlogById(id).subscribe({
      next: blog => {
        this.blog = blog;
        this.blogForm.patchValue({
          title: blog.title,
          description: blog.description,
          // IZMENA: Sada je ovo direktno lista stringova, nema mapiranja
          imageUrls: blog.imageUrls || []
        });
      },
      error: err => console.error('Error loading blog:', err)
    });
  }*/

    private loadBlog(id: number) {
      this.blogService.getBlogById(id).subscribe({
        next: blog => {
          this.blog = blog;
          this.isPublished = blog.state === BlogState.Published;
          this.isActive = blog.state === BlogState.Active;

          this.blogForm.patchValue({
            title: blog.title,
            description: blog.description,
            imageUrls: blog.imageUrls || []
          });
    
          // Ako je published, blokiraj input za naslov
          if (this.isPublished || this.isActive) {
        this.blogForm.get('title')?.disable();
      }
        },
        error: err => console.error('Error loading blog:', err)
      });
    }
    
    



  removeImage(index: number) {
    const urls = this.blogForm.get('imageUrls')?.value as string[] || [];
    urls.splice(index, 1);
    this.blogForm.get('imageUrls')?.setValue(urls);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.processFile(input.files[0]);
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  private processFile(file: File) {
    if (!file.type.startsWith('image/')) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image is too large! Please select an image smaller than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64 = reader.result as string;

      const urls = this.blogForm.get('imageUrls')?.value as string[] || [];
      urls.push(base64);
      this.blogForm.get('imageUrls')?.setValue(urls);

      this.gaService.event('upload_image', 'blog_action', 'User uploaded blog image');
    };

    reader.readAsDataURL(file);
  }


  /*submit() {
    if (!this.blogForm.valid) return;

    const payload: Partial<BlogPost> = {
      title: this.blogForm.value.title!,
      description: this.blogForm.value.description!,
      images: (this.blogForm.value.imageUrls || []).map(url => ({ url }))
    };

    if (this.blogId) {
      // UPDATE
      this.blogService.updateBlog(this.blogId, payload).subscribe({
        next: () => this.router.navigate(['/my-blogs']),
        error: err => console.error('Backend error:', err)
      });
    } else {
      // CREATE
      const currentUser = this.authService.user$.getValue();
      payload['authorId'] = currentUser.id;

      this.blogService.createBlog(payload).subscribe({
        next: () => this.router.navigate(['/my-blogs']),
        error: err => console.error('Backend error:', err)
      });
    }
  }*/
 submit() {
    if (!this.blogForm.valid) return;

    const formValue = this.blogForm.getRawValue();
    const currentUser = this.authService.user$.getValue();

    // Pripremamo objekat koji se poklapa sa 'CreateBlogPostDto' na backendu
    const payload: any = {
      title: formValue.title!,
      description: formValue.description!,
      imageUrls: formValue.imageUrls || [], // Šaljemo listu stringova, ne objekte!
      authorId: currentUser.id
    };

    if (this.blogId) {
      // UPDATE
      // Za update backend traži 'UpdateBlogPostDto' koji takođe ima 'ImageUrls'
      this.blogService.updateBlog(this.blogId, payload).subscribe({
        next: () => {
            this.gaService.event('update_blog', 'content_creation', `Blog ID: ${this.blogId}`);
            this.router.navigate(['/my-blogs']);
        },
        error: err => console.error('Backend error:', err)
      });
    } else {
      // CREATE
      this.blogService.createBlog(payload).subscribe({
        next: () => {
             this.gaService.event('create_blog', 'content_creation', 'New Blog Created');
             this.router.navigate(['/my-blogs']);
        },
        error: err => console.error('Backend error:', err)
      });
    }
  }
}

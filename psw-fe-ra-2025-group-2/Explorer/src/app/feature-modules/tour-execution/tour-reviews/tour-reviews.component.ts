import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TourReviewService } from '../tour-rating.service'; 
import { TourReview, Tour } from '../../tour-authoring/models/tour.model'; 
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';
import { TourService } from '../../tour-authoring/services/tour.service'; 
import { TourExecutionService } from '../../stakeholders/tour-execution.service'; 
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tour-reviews',
  templateUrl: './tour-reviews.component.html',
  styleUrls: ['./tour-reviews.component.css']
})
export class TourReviewsComponent implements OnInit {

  tourId: number = 0;
  tourName: string = ""; 
  reviews: TourReview[] = [];
  user: User | undefined;

  // Polja za editovanje
  editingReviewId: number | null = null;
  editedComment: string = "";
  editedRating: number = 0;
  editedImages: string[] = []; 
  newImageLink: string = ""; 

  // Polja za dodavanje
  shouldShowAddForm: boolean = false;
  newReviewRating: number = 5;
  newReviewComment: string = "";
  newReviewImages: string[] = [];
  newReviewImageLink: string = "";

  // Drag and drop state
  isDraggingNew: boolean = false;
  isDraggingEdit: boolean = false;

  // Polja za validaciju uslova
  hasExecution: boolean = false;
  completionPercentage: number = 0;
  isEligibleToReview: boolean = false;

  constructor(
    private service: TourReviewService,
    private route: ActivatedRoute,
    private authService: AuthService,
    private tourService: TourService,
    private executionService: TourExecutionService, // Servis za proveru progresa
    private gaService: GoogleAnalyticsService
  ) { }

  ngOnInit(): void {
    this.authService.user$.subscribe(user => {
      this.user = user;
    });

    this.route.params.subscribe(params => {
      this.tourId = +params['id'];
      if(this.tourId) {
        this.getReviews();
        this.getTourInfo();
        this.checkEligibility(); 
      }
    });
  }

  getTourInfo(): void {
    this.tourService.getTourPublic(this.tourId).subscribe({
      next: (tour: Tour) => {
        this.tourName = tour.name;
      },
      error: (err: any) => {
        console.log("Error while loading name of the tour:", err);
      }
    });
  }

  getReviews(): void {
    this.service.getReviews(this.tourId).subscribe({
      next: (result: PagedResults<TourReview>) => {
        this.reviews = result.results;
      },
      error: (err) => { console.log(err); }
    });
  }

  // Helper metoda za HTML (rešava NG5002 grešku)
  hasUserReviewed(): boolean {
    if (!this.user || !this.reviews) return false;
    return this.reviews.some(r => r.touristId === this.user!.id);
  }

  checkEligibility(): void {
    if (!this.user || this.user.role !== 'tourist') return;

    this.executionService.getExecution(this.tourId).subscribe({
      next: (execution) => {
        if (execution) {
            this.hasExecution = true;
            this.completionPercentage = execution.completedPercentage || 0; 

            const lastActivityDate = new Date(execution.lastActivity);
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const isRecent = lastActivityDate > sevenDaysAgo;
            
            const isEnoughProgress = this.completionPercentage >= 35;

            this.isEligibleToReview = isEnoughProgress && isRecent;
        } else {
            this.hasExecution = false;
            this.isEligibleToReview = false;
        }
      },
      error: () => {
        this.hasExecution = false;
        this.isEligibleToReview = false;
      }
    });
  }

  toggleAddForm(): void { this.shouldShowAddForm = !this.shouldShowAddForm; }

  addLinkToNewReview(): void {
    if (this.newReviewImageLink.trim()) {
      this.newReviewImages.push(this.newReviewImageLink.trim());
      this.newReviewImageLink = "";
    }
  }
  removeLinkFromNewReview(index: number): void { this.newReviewImages.splice(index, 1); }

  // Drag and drop for new review
  onDragOverNew(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingNew = true;
  }

  onDragLeaveNew(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingNew = false;
  }

  onDropNew(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingNew = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFileForNewReview(files[0]);
    }
  }

  onFileSelectedNew(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.processFileForNewReview(input.files[0]);
  }

  private processFileForNewReview(file: File): void {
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
      this.newReviewImages.push(base64);
    };
    reader.readAsDataURL(file);
  }

  onSubmitReview(): void {
    if (!this.user || !this.user.id) { alert("You need to be logged in!"); return; }

    const newReview: TourReview = {
        rating: this.newReviewRating,
        comment: this.newReviewComment,
        tourId: this.tourId,
        touristId: this.user.id,
        reviewDate: new Date(),
        images: this.newReviewImages,
        executionId: 0, 
        completedPercentage: 0 
    };

    this.service.addReview(newReview).subscribe({
        next: () => {
            this.gaService.event('submit_review', 'user_feedback', `Rating: ${this.newReviewRating} | Tour: ${this.tourId}`);
            alert("Review successfully added!");
            this.shouldShowAddForm = false; 
            this.resetNewReviewForm(); 
            this.getReviews(); 
            this.checkEligibility(); // Osveži status
        },
        error: (err) => {
            console.log("Error:", err);
            const msg = err.error?.detail || err.error || "There has been an error while trying to add a review.";
            alert(msg);
        }
    });
  }

  get canAddReview(): boolean {
    if (!this.user || this.user.role !== 'tourist') return false; 
    
    // Provera da li je već ocenio (koristeći helper metodu)
    if (this.hasUserReviewed()) return false;

    // Provera biznis logike
    return this.isEligibleToReview;
  }
  
  resetNewReviewForm(): void {
    this.newReviewRating = 5;
    this.newReviewComment = "";
    this.newReviewImages = [];
    this.newReviewImageLink = "";
  }

  onDelete(reviewId: number): void {
    if (confirm("Are you sure that you want to delete your review?")) {
      this.service.deleteReview(this.tourId).subscribe({
        next: () => { 
            this.gaService.event('delete_review', 'user_feedback', `TourID: ${this.tourId}`);
            this.getReviews(); 
            this.checkEligibility();
        },
        error: (err) => { 
            console.log(err); 
            alert("Error while deleting a review.");
        }
      });
    }
  }

  onUpdate(review: TourReview): void {
    this.editingReviewId = review.id || null;
    this.editedComment = review.comment;
    this.editedRating = review.rating;
    this.editedImages = review.images ? [...review.images] : [];
    this.newImageLink = ""; 
  }
  

  addImage(): void {
    if (this.newImageLink.trim()) {
        this.editedImages.push(this.newImageLink.trim());
        this.newImageLink = "";
    }
  }
  removeImage(index: number): void { this.editedImages.splice(index, 1); }

  // Drag and drop for edit mode
  onDragOverEdit(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingEdit = true;
  }

  onDragLeaveEdit(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingEdit = false;
  }

  onDropEdit(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDraggingEdit = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFileForEdit(files[0]);
    }
  }

  onFileSelectedEdit(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    this.processFileForEdit(input.files[0]);
  }

  private processFileForEdit(file: File): void {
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
      this.editedImages.push(base64);
    };
    reader.readAsDataURL(file);
  }

  onSave(review: TourReview): void {
    const updatedReview: TourReview = {
        ...review,
        comment: this.editedComment,
        rating: this.editedRating,
        images: this.editedImages
    };
    this.service.updateReview(updatedReview).subscribe({
        next: () => {
            this.gaService.event('update_review', 'user_feedback', `Rating: ${this.editedRating}`);
            this.editingReviewId = null;
            this.getReviews();
        },
        error: (err) => { console.log(err); }
    });
  }
  onCancel(): void { this.editingReviewId = null; this.editedImages = []; }
}
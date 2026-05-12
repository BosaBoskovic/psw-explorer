import { Component, OnInit } from '@angular/core';
import { AuthorAwards } from '../model/author-awards.model';
import { AdministrationService } from '../administration.service';
import { PagedResults } from 'src/app/shared/model/paged-results.model';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-author-awards',
  templateUrl: './author-awards.component.html',
  styleUrls: ['./author-awards.component.css']
})
export class AuthorAwardsComponent implements OnInit {
  awards: AuthorAwards[] = [];
  selectedAwards: AuthorAwards;
  isEditMode: boolean = false;
  shouldRenderForm: boolean = false;

  constructor(private service:AdministrationService,
              private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.getAwards();
  }

  getAwards(): void {
    
    this.service.getAuthorAwards().subscribe({
      next: (result: PagedResults<AuthorAwards>) => {
        this.awards = result.results;
      },
      error: () => {}
    })
  }

  onAddClicked(): void {
    this.isEditMode = false;
    this.shouldRenderForm = true;
  }

  onEditClicked(a: AuthorAwards): void {
    this.selectedAwards = a;
    this.isEditMode = true;
    this.shouldRenderForm = true;
  }

  onDeleteClicked(id: number): void {
    if(this.isEditMode && id == this.selectedAwards.id){
      this.isEditMode = false;
      this.shouldRenderForm = false;
    }
    this.deleteAwards(id);
  }

  deleteAwards(id: number): void {
    this.service.deleteAuthorAwards(id).subscribe({
      next: () => {
        this.gaService.event('delete_award', 'admin_action', `ID: ${id}`);
        this.getAwards();
      }
    })
  }

  onFormClosed(): void {
    this.shouldRenderForm = false;
    this.isEditMode = false;
  }
}

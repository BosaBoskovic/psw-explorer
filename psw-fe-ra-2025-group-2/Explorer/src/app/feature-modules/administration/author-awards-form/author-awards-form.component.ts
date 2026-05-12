import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { FormControl, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { AuthorAwards } from '../model/author-awards.model';
import { AdministrationService } from '../administration.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-author-awards-form',
  templateUrl: './author-awards-form.component.html',
  styleUrls: ['./author-awards-form.component.css']
})
export class AuthorAwardsFormComponent implements OnChanges {

  @Output() awardsUpdated = new EventEmitter<void>();
  @Output() formClosed = new EventEmitter<void>();
  @Input() awards: AuthorAwards;
  @Input() shouldEdit: boolean = false;

  constructor(private service: AdministrationService,
              private gaService: GoogleAnalyticsService
  ) {}

  awardsForm = new FormGroup({
    name: new FormControl('', Validators.required),
    description: new FormControl(''),
    year: new FormControl(new Date().getFullYear(), Validators.required),
    votingStartDate: new FormControl(new Date(), Validators.required),
    votingEndDate: new FormControl(new Date(), Validators.required),
  }, {
    validators: [
      this.yearMatchesDatesValidator,
      this.startBeforeEndValidator,
      this.futureDateValidator
    ]
  });

  ngOnChanges(): void {
    this.awardsForm.reset();

    if (this.shouldEdit && this.awards) {
      this.awardsForm.patchValue({
        name: this.awards.name,
        description: this.awards.description,
        year: this.awards.year,
        votingStartDate: new Date(this.awards.votingStartDate),
        votingEndDate: new Date(this.awards.votingEndDate)
      });
    }
  }

  private yearMatchesDatesValidator(form: AbstractControl) {
    const year = form.get('year')?.value;
    const start = form.get('votingStartDate')?.value;
    const end = form.get('votingEndDate')?.value;

    if (!year || !start || !end) return null;

    const startYear = new Date(start).getFullYear();
    const endYear = new Date(end).getFullYear();

    return (year === startYear && year === endYear)
      ? null
      : { yearMismatch: true };
  }

  private startBeforeEndValidator(form: AbstractControl) {
    const start = form.get('votingStartDate')?.value;
    const end = form.get('votingEndDate')?.value;

    if (!start || !end) return null;

    return new Date(start) < new Date(end)
      ? null
      : { invalidDateRange: true };
  }

  private futureDateValidator(form: AbstractControl){
    const start = form.get('votingStartDate')?.value;
    const end = form.get('votingEndDate')?.value;

    if(!start || !end) return null;

    return ((new Date(start) >= new Date()) && (new Date(end) >= new Date())) ? null : { pastDates: true }
  }

  addAwards(): void {
    const award: AuthorAwards = {
      name: this.awardsForm.value.name!,
      description: this.awardsForm.value.description!,
      year: this.awardsForm.value.year!,
      votingStartDate: this.toIsoLocalDate(this.awardsForm.value.votingStartDate!),
      votingEndDate: this.toIsoLocalDate(this.awardsForm.value.votingEndDate!),
      state: "Draft"
    };

    this.service.addAuthorAwards(award).subscribe({
      next: () => {
          this.gaService.event('create_award', 'admin_action', `Award: ${award.name}`);
          this.awardsUpdated.emit();
          this.formClosed.emit();
      }
    });
  }

  updateAwards(): void {
    if (!this.awards) return;

    const updated: AuthorAwards = {
      id: this.awards.id,
      name: this.awardsForm.value.name!,
      description: this.awardsForm.value.description!,
      year: this.awardsForm.value.year!,
      votingStartDate: this.toIsoLocalDate(this.awardsForm.value.votingStartDate!),
      votingEndDate: this.toIsoLocalDate(this.awardsForm.value.votingEndDate!),
      state: this.awards.state
    };

    this.service.updateAuthorAwards(updated).subscribe({
      next: () => {
          this.gaService.event('update_award', 'admin_action', `Award: ${updated.name}`);
          this.awardsUpdated.emit();
          this.formClosed.emit();
      }
    });
  }

  onCancel(): void {
    this.awardsForm.reset();
    this.formClosed.emit();
  }

  private toIsoLocalDate(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
}

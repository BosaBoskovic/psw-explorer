import { Component, OnInit } from '@angular/core';
import { TourProblem, CreateTourProblem, TourProblemService } from '../tour-problem.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tour-problem-list',
  templateUrl: './tour-problem-list.component.html',
  styleUrls: ['./tour-problem-list.component.css']
})
export class TourProblemListComponent implements OnInit {

  problems: TourProblem[] = [];
  isLoading = false;
  error: string | null = null;

  formModel: CreateTourProblem = {
    tourId: 0,
    category: '',
    priority: '',
    description: ''
  };

  isEditing = false;
  editingProblemId: number | null = null;

  constructor(
    private tourProblemService: TourProblemService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.loadProblems();
  }

  private loadProblems(): void {
    this.isLoading = true;
    this.error = null;

    this.tourProblemService.getForCreator().subscribe({
      next: (data) => {
        this.problems = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Greska pri ucitavanju problema:', err);
        this.error = 'Greska pri ucitavanju problema.';
        this.isLoading = false;
      }
    });
  }

  resetForm(): void {
    this.formModel = {
      tourId: 0,
      category: '',
      priority: '',
      description: ''
    };
    this.isEditing = false;
    this.editingProblemId = null;
    this.error = null;
  }

  submitForm(): void {
    if (!this.formModel.tourId || !this.formModel.category || !this.formModel.priority || !this.formModel.description) {
      this.error = 'Sva polja su obavezna.';
      return;
    }

    if (this.isEditing && this.editingProblemId !== null) {
      this.updateProblem();
    } else {
      this.createProblem();
    }
  }

  private createProblem(): void {
    this.error = null;

    this.tourProblemService.create(this.formModel).subscribe({
      next: (created) => {
        this.gaService.event('report_problem', 'quality_control', `Cat: ${this.formModel.category} | Pri: ${this.formModel.priority}`);
        this.problems.push(created);
        this.resetForm();
      },
      error: (err) => {
        console.error('Greska pri kreiranju problema:', err);
        this.error = 'Greska pri kreiranju problema.';
      }
    });
  }

  startEdit(problem: TourProblem): void {
    this.isEditing = true;
    this.editingProblemId = problem.id;
    this.formModel = {
      tourId: problem.tourId,
      category: problem.category,
      priority: problem.priority,
      description: problem.description
    };
    this.error = null;
  }

  private updateProblem(): void {
    if (this.editingProblemId === null) return;

    // nadji postojeci problem da sacuvamo createdAt i ostala polja koja ne menjamo
    const existing = this.problems.find(p => p.id === this.editingProblemId);
    if (!existing) {
      this.error = 'Problem nije pronadjen u listi.';
      return;
    }

    const updated: TourProblem = {
      ...existing, // zadrzava id, createdAt itd.
      tourId: this.formModel.tourId,
      category: this.formModel.category,
      priority: this.formModel.priority,
      description: this.formModel.description
    };

    this.tourProblemService.update(updated).subscribe({
      next: (result) => {
        this.gaService.event('update_problem', 'quality_control', `ID: ${result.id}`);
        const index = this.problems.findIndex(p => p.id === result.id);
        if (index !== -1) {
          this.problems[index] = result;
        }
        this.resetForm();
      },
      error: (err) => {
        console.error('Greska pri azuriranju problema:', err);
        this.error = 'Greska pri azuriranju problema.';
      }
    });
  }

  deleteProblem(problem: TourProblem): void {
    if (!confirm('Da li sigurno zelis da obrises ovaj problem?')) return;

    this.tourProblemService.delete(problem.id).subscribe({
      next: () => {
        this.gaService.event('delete_problem', 'quality_control', `ID: ${problem.id}`);
        this.problems = this.problems.filter(p => p.id !== problem.id);
        if (this.editingProblemId === problem.id) {
          this.resetForm();
        }
      },
      error: (err) => {
        console.error('Greska pri brisanju problema:', err);
        this.error = 'Greska pri brisanju problema.';
      }
    });
  }
}

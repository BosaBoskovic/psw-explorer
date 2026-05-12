import { Component, OnInit } from '@angular/core';
import { TouristPreference, TourDifficulty } from '../model/tourist-preference.model';
import { TouristPreferenceService } from '../tourist-preference.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-tourist-preferences',
  templateUrl: './tourist-preferences.component.html',
  styleUrls: ['./tourist-preferences.component.css']
})
export class TouristPreferencesComponent implements OnInit {
  preference: TouristPreference | null = null;
  isLoading: boolean = true;
  isEditing: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  // For create/edit form
  editData: TouristPreference = this.getEmptyPreference();

  constructor(private preferenceService: TouristPreferenceService,
              private gaService: GoogleAnalyticsService
  ) { }

  ngOnInit(): void {
    this.loadPreferences();
  }

  loadPreferences(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.preferenceService.getPreferences().subscribe({
      next: (data) => {
        this.preference = data;
        this.isLoading = false;
      },
      error: (error) => {
        if (error.status === 404) {
          // No preferences - that's OK
          this.preference = null;
        } else {
          this.errorMessage = 'Error loading preferences.';
          console.error('Error loading preferences:', error);
        }
        this.isLoading = false;
      }
    });
  }

  startCreate(): void {
    this.editData = this.getEmptyPreference();
    this.isEditing = true;
  }

  startEdit(): void {
    if (this.preference) {
      this.editData = { ...this.preference };
    }
    this.isEditing = true;
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.errorMessage = '';
    this.successMessage = '';
  }

  savePreference(): void {
    this.errorMessage = '';
    this.successMessage = '';

    // Validation
    if (!this.validateScores()) {
      this.errorMessage = 'All ratings must be between 0 and 3.';
      return;
    }

    if (this.preference) {
      // Update existing preferences
      this.preferenceService.updatePreference(this.editData).subscribe({
        next: (data) => {
          this.gaService.event('update_preferences', 'preferences', `Difficulty: ${this.editData.preferredDifficulty}`);
          this.preference = data;
          this.isEditing = false;
          this.successMessage = 'Preferences updated successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error updating preferences.';
          console.error('Error updating preferences:', error);
        }
      });
    } else {
      // Create new preferences
      this.preferenceService.createPreference(this.editData).subscribe({
        next: (data) => {
          this.gaService.event('create_preferences', 'preferences', `Difficulty: ${this.editData.preferredDifficulty}`);
          this.preference = data;
          this.isEditing = false;
          this.successMessage = 'Preferences created successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error creating preferences.';
          console.error('Error creating preferences:', error);
        }
      });
    }
  }

  deletePreference(): void {
    if (confirm('Are you sure you want to delete your preferences?')) {
      this.preferenceService.deletePreference().subscribe({
        next: () => {
          this.gaService.event('delete_preferences', 'preferences', 'User deleted preferences');
          this.preference = null;
          this.successMessage = 'Preferences deleted successfully!';
          setTimeout(() => this.successMessage = '', 3000);
        },
        error: (error) => {
          this.errorMessage = 'Error deleting preferences.';
          console.error('Error deleting preferences:', error);
        }
      });
    }
  }

  validateScores(): boolean {
    return this.editData.walkingScore >= 0 && this.editData.walkingScore <= 3 &&
           this.editData.bicycleScore >= 0 && this.editData.bicycleScore <= 3 &&
           this.editData.carScore >= 0 && this.editData.carScore <= 3 &&
           this.editData.boatScore >= 0 && this.editData.boatScore <= 3;
  }

  addTag(tagInput: HTMLInputElement): void {
    const tag = tagInput.value.trim();
    if (tag && !this.editData.tags.includes(tag)) {
      this.editData.tags.push(tag);
      tagInput.value = '';
    }
  }

  removeTag(tag: string): void {
    this.editData.tags = this.editData.tags.filter(t => t !== tag);
  }

  getDifficultyLabel(difficulty: TourDifficulty): string {
    const labels = {
      [TourDifficulty.Easy]: 'Easy',
      [TourDifficulty.Medium]: 'Medium',
      [TourDifficulty.Hard]: 'Hard'
    };
    return labels[difficulty];
  }

  private getEmptyPreference(): TouristPreference {
    return {
      id: 0,
      touristId: 0,
      preferredDifficulty: TourDifficulty.Easy,
      walkingScore: 0,
      bicycleScore: 0,
      carScore: 0,
      boatScore: 0,
      tags: []
    };
  }
}

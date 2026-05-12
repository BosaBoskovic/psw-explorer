import { Component, Inject, ViewEncapsulation } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TourEnvironmentType, FoodType, AdventureLevel, ActivityType, SuitableFor, TourFilterState } from '../model/tour-filter.model';

@Component({
  selector: 'xp-tour-filters-dialog',
  templateUrl: './tour-filters-dialog.component.html',
  styleUrls: ['./tour-filters-dialog.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class TourFiltersDialogComponent {

  filters: TourFilterState;

  // Expose enums for template
  TourEnvironmentType = TourEnvironmentType;
  FoodType = FoodType;
  AdventureLevel = AdventureLevel;
  ActivityType = ActivityType;
  SuitableFor = SuitableFor;

  // Lists for dropdowns
  environmentTypes = [
    { value: TourEnvironmentType.Urban, label: 'Urban' },
    { value: TourEnvironmentType.Nature, label: 'Nature' },
    { value: TourEnvironmentType.Mixed, label: 'Mixed' }
  ];

  foodTypes = [
    { value: FoodType.Vegetarian, label: 'Vegetarian' },
    { value: FoodType.Vegan, label: 'Vegan' },
    { value: FoodType.GlutenFree, label: 'Gluten Free' },
    { value: FoodType.LocalCuisine, label: 'Local Cuisine' },
    { value: FoodType.FastFood, label: 'Fast Food' },
    { value: FoodType.Finedining, label: 'Fine Dining' },
    { value: FoodType.StreetFood, label: 'Street Food' }
  ];

  adventureLevels = [
    { value: AdventureLevel.Low, label: 'Low' },
    { value: AdventureLevel.Medium, label: 'Medium' },
    { value: AdventureLevel.High, label: 'High' }
  ];

  activityTypes = [
    { value: ActivityType.Adrenaline, label: 'Adrenaline' },
    { value: ActivityType.Cultural, label: 'Cultural' },
    { value: ActivityType.Relaxing, label: 'Relaxing' }
  ];

  suitableForOptions = [
    { value: SuitableFor.Students, label: 'Students' },
    { value: SuitableFor.Children, label: 'Children' },
    { value: SuitableFor.Elderly, label: 'Elderly' },
    { value: SuitableFor.Families, label: 'Families' },
    { value: SuitableFor.Adults, label: 'Adults' }
  ];

  constructor(
    private dialogRef: MatDialogRef<TourFiltersDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data: TourFilterState
  ) {
    // lokalna kopija da se parent ne menja dok ne klikne Apply
    this.filters = {
      sortBy: data.sortBy,
      difficulty: [...(data.difficulty ?? [])],
      minPrice: data.minPrice,
      maxPrice: data.maxPrice,
      environmentType: data.environmentType,
      suitableFor: [...(data.suitableFor ?? [])],
      foodTypes: [...(data.foodTypes ?? [])],
      adventureLevel: data.adventureLevel,
      activityTypes: [...(data.activityTypes ?? [])]
    };
  }

  /* TOGGLE DIFFICULTY */

  toggleDifficulty(level: number): void {
    const index = this.filters.difficulty.indexOf(level);

    if (index === -1) {
      this.filters.difficulty.push(level);
    } else {
      this.filters.difficulty.splice(index, 1);
    }
  }

  /* TOGGLE SUITABLE FOR */
  
  toggleSuitableFor(value: SuitableFor): void {
    const index = this.filters.suitableFor.indexOf(value);
    if (index === -1) {
      this.filters.suitableFor.push(value);
    } else {
      this.filters.suitableFor.splice(index, 1);
    }
  }

  /* TOGGLE FOOD TYPE */
  
  toggleFoodType(value: FoodType): void {
    const index = this.filters.foodTypes.indexOf(value);
    if (index === -1) {
      this.filters.foodTypes.push(value);
    } else {
      this.filters.foodTypes.splice(index, 1);
    }
  }

  /* TOGGLE ACTIVITY TYPE */
  
  toggleActivityType(value: ActivityType): void {
    const index = this.filters.activityTypes.indexOf(value);
    if (index === -1) {
      this.filters.activityTypes.push(value);
    } else {
      this.filters.activityTypes.splice(index, 1);
    }
  }

  /* APPLY */

  apply(): void {
    this.dialogRef.close(this.filters);
  }

  /* RESET */

  reset(): void {
    this.filters.sortBy = 'price-asc';
    this.filters.difficulty = [];
    this.filters.minPrice = undefined;
    this.filters.maxPrice = undefined;
    this.filters.environmentType = undefined;
    this.filters.suitableFor = [];
    this.filters.foodTypes = [];
    this.filters.adventureLevel = undefined;
    this.filters.activityTypes = [];
  }


  /* CANCEL */

  cancel(): void {
    this.dialogRef.close();
  }
}

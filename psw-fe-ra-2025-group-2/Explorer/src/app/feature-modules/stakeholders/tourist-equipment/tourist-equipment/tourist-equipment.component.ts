import { Component, OnInit } from '@angular/core';
import { Equipment } from 'src/app/feature-modules/administration/model/equipment.model';
import { TouristEquipment } from '../../model/tourist-equipment.model';
import { AdministrationService } from 'src/app/feature-modules/administration/administration.service';
import { StakeholdersService } from 'src/app/feature-modules/stakeholders.service';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';

import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'xp-tourist-equipment',
  templateUrl: './tourist-equipment.component.html',
  styleUrls: ['./tourist-equipment.component.css']
})
export class TouristEquipmentComponent implements OnInit {

  allEquipment: Equipment[] = [];
  touristEquipment: TouristEquipment | null = null;

  touristId!: number;

  constructor(
    private adminService: AdministrationService,
    private stakeholderService: StakeholdersService,
    private authService: AuthService,
    private gaService: GoogleAnalyticsService
  ) {}

  ngOnInit(): void {
    this.touristId = this.authService.user$.value.id;
    this.loadAllEquipment();
    this.loadTouristEquipment();
  }

  loadAllEquipment(): void {
    this.stakeholderService.getAllEquipment().subscribe({
      next: (res) => {
        this.allEquipment = res.results;
      },
      error: (err) => {
        console.error("Greška pri učitavanju opreme:", err);
      }
    });
  }

  loadTouristEquipment(): void {
    this.stakeholderService.getTouristEquipment(this.touristId).subscribe({
      next: (res) => {
        this.touristEquipment = res;
      }
    });
  }

  add(equipmentId: number): void {
    if (!this.touristEquipment) return;

    // dodaj ID u listu equipment ID-jeva
    this.touristEquipment.equipment.push(equipmentId);

    // pozovi update
    this.stakeholderService.updateTouristEquipment(this.touristEquipment).subscribe({
      next: () => {
        this.gaService.event('add_equipment', 'tourist_equipment', `ID: ${equipmentId}`);
        this.loadTouristEquipment();
      }
    });
  }

  remove(equipmentId: number): void {
    if (!this.touristEquipment) return;

    // ukloni ID
    this.touristEquipment.equipment =
      this.touristEquipment.equipment.filter(id => id !== equipmentId);

    // pozovi update
    this.stakeholderService.updateTouristEquipment(this.touristEquipment).subscribe({
      next: () => {
        this.gaService.event('remove_equipment', 'tourist_equipment', `ID: ${equipmentId}`);
        this.loadTouristEquipment();
      }
    });
  }

  isInList(equipmentId: number): boolean {
    if (!this.touristEquipment) return true;
    return this.touristEquipment.equipment.includes(equipmentId);
  }

}

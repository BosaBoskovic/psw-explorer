import { Component, OnInit, ViewChild } from '@angular/core';
import { Encounter } from '../model/encounter.model';
import { EncounterService } from '../encounter.service';
import { PagedResults } from 'src/app/shared/model/paged-results.model';
import { EncounterFormComponent } from '../encounter-form/encounter-form.component'; 

@Component({
  selector: 'xp-encounter-overview',
  templateUrl: './encounter-overview.component.html',
  styleUrls: ['./encounter-overview.component.css']
})
export class EncounterOverviewComponent implements OnInit {

  data: Encounter[] = [];
  displayedColumns: string[] = ['name', 'description', 'xp', 'type', 'status', 'actions'];
  
  shouldRenderForm: boolean = false;
  shouldEdit: boolean = false;
  selectedEncounter: Encounter | null = null;

  // <--- PRISTUP FORMI
  @ViewChild(EncounterFormComponent) formComponent?: EncounterFormComponent;

  constructor(private service: EncounterService) { }

  ngOnInit(): void {
    this.loadEncounters();
  }

  loadEncounters(): void {
    this.service.getEncounters(1, 100).subscribe({
      next: (result: PagedResults<Encounter>) => {
        this.data = result.results;
      },
      error: (err) => {
        console.error('Error loading encounters', err);
      }
    });
  }

  addEncounter(): void {
    this.shouldEdit = false;
    this.selectedEncounter = null;
    this.shouldRenderForm = true;

    // <--- SAČEKAJ PA SKROLUJ
    setTimeout(() => {
      this.formComponent?.scrollIntoView();
    }, 100);
  }

  editEncounter(encounter: Encounter): void {
    this.shouldEdit = true;
    this.selectedEncounter = encounter;
    this.shouldRenderForm = true;

    // <--- SAČEKAJ PA SKROLUJ
    setTimeout(() => {
      this.formComponent?.scrollIntoView();
    }, 100);
  }

  deleteEncounter(encounter: Encounter): void {
    if(confirm('Are you sure?')) {
        this.service.deleteEncounter(encounter.id!).subscribe({
            next: () => this.loadEncounters()
        });
    }
  }

  activate(encounter: Encounter): void {
    this.service.activateEncounter(encounter.id!).subscribe({
        next: () => this.loadEncounters()
    });
  }

  archive(encounter: Encounter): void {
    this.service.archiveEncounter(encounter.id!).subscribe({
        next: () => this.loadEncounters()
    });
  }

  onFormUpdated(): void {
    this.shouldRenderForm = false;
    this.loadEncounters();
  }
}
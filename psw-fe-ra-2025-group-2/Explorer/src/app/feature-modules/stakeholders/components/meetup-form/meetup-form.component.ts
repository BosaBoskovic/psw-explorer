import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MeetupDto } from '../../models/meetup.model';
import { ViewChild } from '@angular/core';
import { MapComponent, MapPoint } from 'src/app/shared/map/map.component';


import { GoogleAnalyticsService } from 'ngx-google-analytics';

@Component({
  selector: 'app-meetup-form',
  templateUrl: './meetup-form.component.html',
  styleUrls: ['./meetup-form.component.css']
})
export class MeetupFormComponent implements OnInit, OnChanges {
  @Input() meetup: MeetupDto | null = null; // when null -> create new
  @Input() submitting = false;
  @Output() save = new EventEmitter<MeetupDto>();
  @Output() cancel = new EventEmitter<void>();

  form: FormGroup;

  @ViewChild(MapComponent) map!: MapComponent;

  mapPoints: MapPoint[] = [];

  centerLat = 45.2396;
  centerLng = 19.8227;
  zoom = 13;

  locationRequired = false;


  constructor(private fb: FormBuilder,
              private gaService: GoogleAnalyticsService
  ) {
    this.form = this.fb.group({
      id: [null],
      name: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', [Validators.required]],
      date: ['', [Validators.required]],
      latitude: [0, [Validators.required]],
      longitude: [0, [Validators.required]],
      creatorId: [null]
    });
  }

  ngOnInit(): void {
    // nothing
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['meetup']) {
      this.patchForm();
    }
  }

  private patchForm() {
    if (!this.meetup) {
      this.form.reset({
        id: null,
        name: '',
        description: '',
        date: '',
        latitude: null,
        longitude: null,
        creatorId: null
      });
  
      this.mapPoints = [];
      return;
    }
  
    this.form.patchValue({
      id: this.meetup.id ?? null,
      name: this.meetup.name,
      description: this.meetup.description,
      date: this.toInputDate(this.meetup.date),
      latitude: this.meetup.latitude,
      longitude: this.meetup.longitude,
      creatorId: this.meetup.creatorId ?? null
    });
  
    if (this.meetup.latitude && this.meetup.longitude) {
      this.centerLat = this.meetup.latitude;
      this.centerLng = this.meetup.longitude;
  
      this.mapPoints = [{
        lat: this.meetup.latitude,
        lng: this.meetup.longitude,
        popupText: 'Meetup location'
      }];
    }
  }
  
  onMapClick(point: MapPoint) {
    if (!point) {
      return;
    }
  
    // upiši koordinate u formu
    this.form.patchValue({
      latitude: point.lat,
      longitude: point.lng
    });
  
    // postavi marker
    this.mapPoints = [
      {
        lat: point.lat,
        lng: point.lng,
        popupText: 'Meetup location'
      }
    ];
  
    // centriraj mapu
    this.centerLat = point.lat;
    this.centerLng = point.lng;
  
    // makni poruku o grešci
    this.locationRequired = false;
  }
  

  // convert ISO or Date-like string to input[type=datetime-local] value
  private toInputDate(value?: string): string {
    if (!value) return '';
    const d = new Date(value);
    // local datetime without seconds and timezone
    const pad = (n: number) => n.toString().padStart(2, '0');
    const y = d.getFullYear();
    const m = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hh = pad(d.getHours());
    const mm = pad(d.getMinutes());
    return `${y}-${m}-${day}T${hh}:${mm}`;
  }

  // inverse: from local input to ISO string
  private fromInputDate(v: string): string {
    if (!v) return '';
    const d = new Date(v);
    return d.toISOString();
  }

  onSave() {
    if (!this.form.value.latitude || !this.form.value.longitude) {
      this.locationRequired = true;
      return;
    }
    
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const val = this.form.value;
    const result: MeetupDto = {
      id: val.id ?? undefined,
      name: val.name,
      description: val.description,
      date: this.fromInputDate(val.date),
      latitude: Number(val.latitude),
      longitude: Number(val.longitude),
      creatorId: val.creatorId ?? undefined
    };

    this.save.emit(result);
  }

  onCancel() {
    this.cancel.emit();
  }
}
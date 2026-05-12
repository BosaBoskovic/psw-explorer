import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DigitalDiary } from '../model/digital-diary.model';

@Component({
  selector: 'app-digital-diary-form',
  templateUrl: './digital-diary-form.component.html',
  styleUrls: ['./digital-diary-form.component.css']
})
export class DigitalDiaryFormComponent {
  @Input() diary: any = {
    name: '',
    createdDate: new Date(), // PROMENI IZ '' U new Date()
    status: 'draft',
    country: '',
    city: ''
  };

  @Output() diarySaved = new EventEmitter<DigitalDiary>();

  get isEditMode(): boolean {
    return !!(this.diary && this.diary.id);
  }

  saveDiary() {
    // Osiguraj da je createdDate uvek setovan
    if (!this.diary.createdDate) {
      this.diary.createdDate = new Date();
    }
    this.diarySaved.emit(this.diary);
  }

  onSubmit() {
    if (this.diary) {
      this.saveDiary();
    } else {
      console.error('Diary is undefined');
    }
  }
}
import { Component, OnInit } from '@angular/core';
import { HelpService } from '../help.service';
import { UpdateHelpSettingsDto } from '../model/help-settings.model';
import { FaqItemDto } from '../model/faq.model';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { User } from 'src/app/infrastructure/auth/model/user.model';

interface FaqCategory {
  name: string;
  items: FaqItemDto[];
}

@Component({
  selector: 'xp-help-modal',
  templateUrl: './help-settings.component.html',
  styleUrls: ['./help-settings.component.css']
})
export class HelpModalComponent implements OnInit {

  isOpen = false;
  tooltipsEnabled = true;
  expandedFaq: number  | null = null;
  faqCategories: FaqCategory[] = [];
  isAdmin = false;

  newFaq = {
    question: '',
    answer: '',
    category: ''
  };

  allCategories: string[] = [];
  selectedCategory: string = '';
  isAddingNewCategory = false;
  newCategoryName = '';

  editingFaqId: number | null = null;
  editModel = {
    question: '',
    answer: ''
  };

  user: User | undefined;

  constructor(
    private helpService: HelpService,
    private router: Router,
    private snackBar: MatSnackBar,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    
    this.authService.user$.subscribe((user: User | undefined) => { 
        this.user = user;
        if(!user){
            this.isAdmin = false;
            this.faqCategories = [];
            this.tooltipsEnabled = false;
            return;
        }
        
        this.isAdmin = user?.role === 'administrator';
    });
  }

  loadHelpSettings(): void {
    this.helpService.getHelpSettings().subscribe({
      next: settings => {
        this.tooltipsEnabled = settings.showTooltips;
      },
      error: () => {
        this.snackBar.open('Error loading help settings', 'OK', { duration: 3000 });
      }
    });
  }

  toggleTooltips(): void {
    this.tooltipsEnabled = !this.tooltipsEnabled;
    const dto: UpdateHelpSettingsDto = { showTooltips: this.tooltipsEnabled };

    this.helpService.updateHelpSettings(dto).subscribe({
      next: () => {
        this.snackBar.open(
          this.tooltipsEnabled ? 'Tooltips enabled 💡' : 'Tooltips disabled',
          'OK',
          { duration: 2000 }
        );

        window.dispatchEvent(
          new CustomEvent('tooltipsToggled', {
            detail: { enabled: this.tooltipsEnabled }
          })
        );
      },
      error: () => {
        this.tooltipsEnabled = !this.tooltipsEnabled;
        this.snackBar.open('Error updating settings', 'OK', { duration: 3000 });
      }
    });
  }

  loadFaq(): void {
    this.helpService.getActiveFaq().subscribe({
      next: items => {
        const grouped: Record<string, FaqItemDto[]> = {};

        items.forEach(item => {
          if (!grouped[item.category]) {
            grouped[item.category] = [];
          }
          grouped[item.category].push(item);
        });

        this.faqCategories = Object.entries(grouped).map(
          ([name, items]) => ({ name, items })
        );

        this.allCategories = Object.keys(grouped);
        if (!this.selectedCategory && this.allCategories.length > 0) {
          this.selectedCategory = this.allCategories[0];
        }
      },
      error: () => {
        this.snackBar.open('Error loading FAQ', 'OK', { duration: 3000 });
      }
    });
  }

  onCategoryChange(event: any) {
    if (event.target.value === '__new__') {
        this.isAddingNewCategory = true;
        this.newCategoryName = '';
        this.selectedCategory = '';
    } else {
        this.isAddingNewCategory = false;
        this.selectedCategory = event.target.value;
    }
  }

  toggleFaq(id: number): void {
    this.expandedFaq = this.expandedFaq === id ? null : id;
  }

  addFaq(): void {
    const category = this.isAddingNewCategory ? this.newCategoryName?.trim() : this.selectedCategory?.trim();

    if (!this.newFaq.question || !this.newFaq.answer || !category) {
      this.snackBar.open('Fill all FAQ fields', 'OK', { duration: 2000 });
      return;
    }

    const payload = {
        question: this.newFaq.question,
        answer: this.newFaq.answer,
        category
    };

    this.helpService.addFaq(payload).subscribe({
      next: () => {
        this.snackBar.open('FAQ added ✅', 'OK', { duration: 2000 });
        this.newFaq = { question: '', answer: '', category: '' };
        this.selectedCategory = this.allCategories[0] || '';
        this.isAddingNewCategory = false;
        this.newCategoryName = '';
        this.loadFaq();
      },
      error: () => {
        this.snackBar.open('Error adding FAQ', 'OK', { duration: 3000 });
      }
    });
  }

  deleteFaq(id: number): void {
    if (!confirm('Delete FAQ?')) return;

    this.helpService.deleteFaq(id).subscribe(() => {
      this.snackBar.open('FAQ deleted', 'OK', { duration: 2000 });
      this.loadFaq();
    });
  }


  startEditFaq(faq: FaqItemDto): void {
    this.editingFaqId = faq.id;
    this.editModel = {
        question: faq.question,
        answer: faq.answer
    };
  }

  cancelEdit(): void {
     this.editingFaqId = null;
  }

  saveEditFaq(faq: FaqItemDto): void {
      if (!this.editModel.question || !this.editModel.answer) {
          this.snackBar.open('Fill all fields', 'OK', { duration: 2000 });
          return;
      }

      const updatedFaq: FaqItemDto = {
          ...faq,
          question: this.editModel.question,
          answer: this.editModel.answer
      };

      this.helpService.updateFaq(updatedFaq).subscribe(() => {
          this.snackBar.open('FAQ updated ✅', 'OK', { duration: 2000 });
          this.editingFaqId = null;
          this.loadFaq();
      });
  }

  openSupport(): void {
    this.isOpen = false;
    this.router.navigate(['/messages'], {
      queryParams: { adminChat: true }
    });
  }

  open(): void {
    if (!this.isOpen) {
        this.isOpen = true;

        if (this.user) {
          this.loadHelpSettings();
          this.loadFaq();
        }
    }
  }


  close(): void {
    this.isOpen = false;
  }

  openAdminMessages(): void{
    this.isOpen = false;
    this.router.navigate(['/messages']);
  }
}

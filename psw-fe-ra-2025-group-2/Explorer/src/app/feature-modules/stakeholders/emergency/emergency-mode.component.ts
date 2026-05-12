import { Component, OnInit, OnDestroy } from '@angular/core';
import { EmergencyService } from './emergency.service';
import {
  EmergencyResponse,
  PhrasebookLanguageDto,
  PhrasebookSentenceDto
} from './model/emergency.model';
import { AuthService } from 'src/app/infrastructure/auth/auth.service';
import { PositionService, TouristPositionDto } from 'src/app/feature-modules/stakeholders/position.service';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { of, firstValueFrom } from 'rxjs';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-emergency-mode',
  templateUrl: './emergency-mode.component.html',
  styleUrls: ['./emergency-mode.component.css']
})
export class EmergencyModeComponent implements OnInit {

  /* ===== Emergency data ===== */
  loading = false;
  error: string | null = null;
  data: EmergencyResponse | null = null;

  country = 'RS';
  availableCountries = ['RS', 'US'];
  useSimulated = false;
  private positionSub: Subscription | null = null;
  private storageKey = 'emergency:lastCountry';

  /* ===== Phrasebook ===== */
  languages: PhrasebookLanguageDto[] = [];
  sentences: PhrasebookSentenceDto[] = [];

  sourceLang: string | null = 'en';
  targetLang: string | null = 'sr';

  categories: string[] = [];
  sentencesByCategory: Record<string, PhrasebookSentenceDto[]> = {};
  selectedCategory: string | null = null;

  selectedKey: string | null = null;
  inputText = '';
  outputText = '';

  translating = false;
  translateError = '';

  constructor(
    private emergencyService: EmergencyService,
    private authService: AuthService,
    private positionService: PositionService,
    private http: HttpClient
  ) {}

  /* ================= INIT ================= */

  ngOnInit(): void {
    this.loadPhrasebook();

    // restore last country if present
    const last = localStorage.getItem(this.storageKey);
    if (last) {
      this.country = last;
    }

    // subscribe to simulator/backend position updates
    this.positionSub = this.positionService.position$.subscribe(pos => {
      if (pos) {
        this.handlePositionChange(pos);
      }
    });

    // normal initial load
    this.load();
  }

  scrollToTranslator(): void {
    try {
      const el = document.getElementById('translator');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.focus();
      }
    } catch (e) {
      // fallback: noop
    }
  }

  ngOnDestroy(): void {
    this.positionSub?.unsubscribe();
  }

  /* ================= EMERGENCY ================= */

  load(): void {
    this.loading = true;
    this.error = null;

    this.emergencyService.getEmergency(this.country).subscribe({
      next: res => {
        this.data = res;
        this.loading = false;
      },
      error: err => {
        this.error = 'Failed to load emergency data.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  onCountryChange(): void {
    localStorage.setItem(this.storageKey, this.country);
    this.load();
  }

  private async handlePositionChange(pos: TouristPositionDto): Promise<void> {
    const c = await this.reverseGeocode(pos.latitude, pos.longitude);
    if (c) {
      this.country = c;
      localStorage.setItem(this.storageKey, this.country);
      this.load();
    }
  }

  phoneLink(phone?: string | null): string | null {
    return phone ? `tel:${phone}` : null;
  }

  mapLink(address?: string): string | null {
    return address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
      : null;
  }

  openMap(address?: string): void {
    const url = this.mapLink(address);
    if (url) {
      window.open(url, '_blank');
    }
  }

  /* ================= PHRASEBOOK ================= */

  private loadPhrasebook(): void {
    this.emergencyService.getPhrasebookLanguages().subscribe({
      next: langs => {
        this.languages = langs ?? [];

        if (!this.languages.find(l => l.code === this.sourceLang)) {
          this.sourceLang = this.languages[0]?.code ?? null;
        }
        if (!this.languages.find(l => l.code === this.targetLang)) {
          this.targetLang =
            this.languages.find(l => l.code === 'sr')?.code
            ?? this.languages[0]?.code
            ?? null;
        }

        if (this.sourceLang) {
          this.loadSentences();
        }
      },
      error: () => {
        this.translateError = 'Failed to load languages.';
      }
    });
  }

  private loadSentences(): void {
    if (!this.sourceLang) return;

    this.emergencyService.getPhrasebookSentences(this.sourceLang).subscribe({
      next: s => {
        const all = s ?? [];

        /* izbaci CAT_* iz fraza */
        this.sentences = all.filter(x => !x.key?.startsWith('CAT_'));

        /* grupisanje po POL / MED / FIRE / DIR */
        const byCat: Record<string, PhrasebookSentenceDto[]> = {};

        for (const item of this.sentences) {
          const key = item.key ?? '';
          const cat = key.includes('_') ? key.split('_')[0] : 'GEN';
          (byCat[cat] ??= []).push(item);
        }

        this.sentencesByCategory = byCat;
        this.categories = Object.keys(byCat).sort();

        this.selectedCategory = this.categories[0] ?? null;
        this.selectedKey = null;
        this.inputText = '';
        this.outputText = '';
        this.translateError = '';
      },
      error: () => {
        this.translateError = 'Failed to load phrases.';
      }
    });
  }

  onSourceLangChange(): void {
    this.selectedCategory = null;
    this.selectedKey = null;
    this.inputText = '';
    this.outputText = '';
    this.translateError = '';

    this.loadSentences();
  }

  onCategoryChange(): void {
    this.selectedKey = null;
    this.inputText = '';
    this.outputText = '';
    this.translateError = '';
  }

  onPhraseSelected(): void {
    const picked = this.sentences.find(x => x.key === this.selectedKey);
    this.inputText = picked?.text ?? '';
    this.outputText = '';
    this.translateError = '';
  }

  get sentencesForCategory(): PhrasebookSentenceDto[] {
    if (!this.selectedCategory) return [];
    return this.sentencesByCategory[this.selectedCategory] ?? [];
  }

  /* ================= TRANSLATION ================= */

  translate(): void {
    if (!this.selectedKey || !this.sourceLang || !this.targetLang) return;

    this.translating = true;
    this.translateError = '';
    this.outputText = '';

    this.emergencyService.translatePhrasebook({
      key: this.selectedKey,
      sourceLang: this.sourceLang,
      targetLang: this.targetLang
    }).subscribe({
      next: res => {
        this.outputText = res?.translatedText ?? '';
        this.translating = false;
      },
      error: () => {
        this.translateError = 'Translation failed.';
        this.translating = false;
      }
    });
  }

  /* ================= LABELS ================= */

  uiLabel(key: string): string {
    const lang = this.sourceLang ?? 'en';

    const dict: any = {
      from: { en: 'From', sr: 'Sa', de: 'Von', it: 'Da', es: 'De', fr: 'De' },
      to: { en: 'To', sr: 'Na', de: 'Nach', it: 'A', es: 'A', fr: 'À' },
      category: { en: 'Category', sr: 'Kategorija', de: 'Kategorie', it: 'Categoria', es: 'Categoría', fr: 'Catégorie' },
      choosePhrase: { en: 'Choose a phrase', sr: 'Izaberi rečenicu', de: 'Satz auswählen', it: 'Scegli una frase', es: 'Elige una frase', fr: 'Choisissez une phrase' },
      translate: { en: 'Translate', sr: 'Prevedi', de: 'Übersetzen', it: 'Traduci', es: 'Traducir', fr: 'Traduire' },
      translating: { en: 'Translating...', sr: 'Prevodim...', de: 'Übersetze...', it: 'Traduco...', es: 'Traduciendo...', fr: 'Traduction...' },
      output: { en: 'Output', sr: 'Rezultat', de: 'Ergebnis', it: 'Risultato', es: 'Resultado', fr: 'Résultat' }
    };

    return dict[key]?.[lang] ?? dict[key]?.en ?? key;
  }

  categoryLabel(cat: string): string {
    const labelKey = `CAT_${cat}`;
    const found = this.sentences.find(s => s.key === labelKey);
    return found?.text ?? cat;
  }

  /* ================= GEO ================= */

  private async reverseGeocode(lat: number, lon: number): Promise<string | null> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
      const res: any = await firstValueFrom(
        this.http.get(url).pipe(catchError(() => of(null)))
      );
      return res?.address?.country_code?.toUpperCase() ?? null;
    } catch {
      return null;
    }
  }
}

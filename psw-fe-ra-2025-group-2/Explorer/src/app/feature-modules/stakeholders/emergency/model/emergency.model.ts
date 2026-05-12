export interface EmergencyPlace {
  name: string;
  address?: string;
  phone?: string | null;
}

export interface Embassy {
  name: string;
  address?: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
}

export interface Phrase {
  myText: string;
  localText: string;
}

export interface PhraseCategory {
  category: string;
  phrases: Phrase[];
}

export interface EmergencyResponse {
  countryCode: string;
  hospitals: EmergencyPlace[];
  policeStations: EmergencyPlace[];
  fireStations: EmergencyPlace[];
  instructions: string;
  disclaimer: string;
  embassies: Embassy[];
  phraseCategories: PhraseCategory[];
}

export interface PhrasebookLanguageDto {
  code: string;
  name: string;
}

export interface PhrasebookSentenceDto {
  key: string;
  text: string;
}

export interface PhrasebookTranslateRequestDto {
  key: string;
  sourceLang: string;
  targetLang: string;
}

export interface PhrasebookTranslateResponseDto {
  key: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
}

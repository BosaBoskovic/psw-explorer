export interface FaqItemDto {
  id: number;
  category: string;
  question: string;
  answer: string;
  isActive: boolean;
}

export interface CreateFaqItemDto {
  category: string;
  question: string;
  answer: string;
}

export interface UpdateFaqItemDto {
  category: string;
  question: string;
  answer: string;
}
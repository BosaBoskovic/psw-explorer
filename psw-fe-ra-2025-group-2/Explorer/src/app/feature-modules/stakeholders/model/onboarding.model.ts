export interface OnboardingSlide {
    id?: number;
    title: string;
    bodyText: string;
    ordinal: number;
    role: number;
}

export interface OnboardingProgress {
    userId: number;
    hasCompletedOnboarding: boolean;
}
export interface AuthorAwards {
    id?: number;
    name: string;
    description?: string;
    year: number;
    state: string;
    votingStartDate: Date | string;
    votingEndDate: Date | string;
}
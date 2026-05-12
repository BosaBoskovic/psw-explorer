export interface BlogImage {
    url: string;
  }

  export enum BlogState {
    Draft = 0,
    Published = 1,
    Active = 2,
    Famous = 3,
    Closed = 4,
    Archived = 5
  }
  
  export interface BlogPost {
    id: number;
    title: string;
    description: string;
    createdAt: string; // ISO string
    updatedAt?: string;
    authorId: number;
    //images?: BlogImage[];
    imageUrls?: string[];

    state: BlogState;
    score: number;
    upvoteCount: number;
    downvoteCount: number;
    userVote?: number | null;// 1 = upvote, -1 = downvote, null = no vote
  }

  export interface VoteResult {
    score: number;
    upvoteCount: number;
    downvoteCount: number;
    userVote?: number | null;
  }
  
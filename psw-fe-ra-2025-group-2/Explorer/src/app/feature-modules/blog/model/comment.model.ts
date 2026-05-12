export interface Comment {
  id: number;
  blogPostId: number;
  userId: number;
  userName: string;
  text: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateCommentDto {
  blogPostId: number;
  text: string;
}

export interface UpdateCommentDto {
  text: string;
}
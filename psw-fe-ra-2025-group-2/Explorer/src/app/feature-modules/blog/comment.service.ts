import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Comment, CreateCommentDto, UpdateCommentDto } from './model/comment.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private apiUrl = environment.apiHost + 'blogpost/comments';

  constructor(private http: HttpClient) {}

  getCommentsByBlogPostId(blogPostId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/by-post/${blogPostId}`);
  }

  createComment(dto: CreateCommentDto): Observable<Comment> {
    return this.http.post<Comment>(this.apiUrl, dto);
  }

  updateComment(id: number, dto: UpdateCommentDto): Observable<Comment> {
    return this.http.put<Comment>(`${this.apiUrl}/${id}`, dto);
  }

  deleteComment(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BlogPost, VoteResult } from './model/blog.model';
import { environment } from 'src/env/environment';

@Injectable({
  providedIn: 'root'
})
export class BlogService {
  private apiUrl = environment.apiHost + 'blogpost';

  constructor(private http: HttpClient) {}

  getBlogsByAuthor(authorId: number): Observable<BlogPost[]> {
    return this.http.get<BlogPost[]>(`${this.apiUrl}/author/${authorId}`);
  }

  createBlog(blog: Partial<BlogPost>): Observable<BlogPost> {
    return this.http.post<BlogPost>(this.apiUrl, blog);
  }
  getBlogById(id: number): Observable<BlogPost> {
    return this.http.get<BlogPost>(`${this.apiUrl}/${id}`);
  }
  updateBlog(id: number, blog: Partial<BlogPost>): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, blog);
  }

  publishBlog(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/publish`, {});
  }

  archiveBlog(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/archive`, {});
  }

  getAllBlogs(status?: number): Observable<BlogPost[]> {
    let params = new HttpParams();
    if (status !== undefined) {
      params = params.set('status', status.toString());
    }
    return this.http.get<BlogPost[]>(this.apiUrl, { params });
  }

  vote(blogId: number, value: number): Observable<VoteResult> {
    const params = new HttpParams().set('value', value.toString());
    return this.http.post<VoteResult>(`${this.apiUrl}/${blogId}/vote`, {}, { params });
  }

  removeVote(blogId: number): Observable<VoteResult> {
    return this.http.delete<VoteResult>(`${this.apiUrl}/${blogId}/vote`);
  }
}

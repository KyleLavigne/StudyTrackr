import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Course, SaveCoursePayload } from '../models/course.model';

@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/courses`;

  list() {
    return this.http.get<readonly Course[]>(this.baseUrl);
  }

  create(payload: SaveCoursePayload) {
    return this.http.post<Course>(this.baseUrl, payload);
  }

  update(id: string, payload: SaveCoursePayload) {
    return this.http.put<Course>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string) {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}

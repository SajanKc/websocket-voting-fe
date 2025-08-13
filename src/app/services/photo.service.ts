import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Photo } from '../models/photo.model';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Photo[]> {
    return this.http.get<Photo[]>(this.apiUrl + '/photos');
  }

  vote(submissionId: number): Observable<any> {
    console.log('Voted for:', submissionId);
    return this.http.post(`${this.apiUrl}/votes/${submissionId}`, {});
  }
}

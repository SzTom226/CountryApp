import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Region } from '../models/region';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RegionService {

  private apiUrl = `${environment.apiUrl}/v1/regions`;

  constructor(private http: HttpClient) { }

  getRegions(): Observable<Region[]> {
    return this.http.get<Region[]>(this.apiUrl);
  }

  getRegion(id: number): Observable<Region> {
    return this.http.get<Region>(`${this.apiUrl}/${id}`);
  }

  addRegion(region: Region): Observable<Region> {
    return this.http.post<Region>(this.apiUrl, region);
  }

  updateRegion(region: Region): Observable<Region> {
    return this.http.put<Region>(`${this.apiUrl}/${region.regid}`, region);
  }

  deleteRegion(regid: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${regid}`);
  }
}
import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { RegionService } from './regionService';
import { Region } from '../models/region';
import { environment } from '../../environments/environment';

describe('RegionService', () => {
  let service: RegionService;
  let httpMock: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/v1/regions`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        RegionService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(RegionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getRegions', () => {
    it('should send a GET request to the correct URL', () => {
      const mockRegions: Region[] = [
        { regid: 1, regname: 'Európa' },
        { regid: 2, regname: 'Ázsia' }
      ];

      service.getRegions().subscribe(regions => {
        expect(regions).toEqual(mockRegions);
        expect(regions.length).toBe(2);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockRegions);
    });

    it('should return an empty array if no regions exist', () => {
      service.getRegions().subscribe(regions => {
        expect(regions).toEqual([]);
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush([]);
    });

    it('should propagate an error if the request fails', () => {
      service.getRegions().subscribe({
        next: () => {
          throw new Error('Ennek nem szabadna sikeresen lefutnia');
        },
        error: (err) => {
          expect(err.status).toBe(500);
        }
      });

      const req = httpMock.expectOne(apiUrl);
      req.flush('Szerver hiba', { status: 500, statusText: 'Internal Server Error' });
    });
  });

  describe('getRegion', () => {
    it('should send a GET request to the correct URL with the id', () => {
      const mockRegion: Region = { regid: 1, regname: 'Európa' };

      service.getRegion(1).subscribe(region => {
        expect(region).toEqual(mockRegion);
      });

      const req = httpMock.expectOne(`${apiUrl}/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockRegion);
    });

    it('should propagate a 404 error for a non-existent region', () => {
      service.getRegion(9999).subscribe({
        next: () => {
          throw new Error('Ennek nem szabadna sikeresen lefutnia');
        },
        error: (err) => {
          expect(err.status).toBe(404);
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/9999`);
      req.flush('Not found', { status: 404, statusText: 'Not Found' });
    });
  });
});
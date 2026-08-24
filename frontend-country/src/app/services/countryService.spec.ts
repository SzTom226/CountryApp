import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { CountryService } from './countryService';
import { Country } from '../models/country';
import { environment } from '../../environments/environment';

describe('CountryService', () => {
    let service: CountryService;
    let httpMock: HttpTestingController;
    const apiUrl = `${environment.apiUrl}/v2/countries`;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [CountryService, provideHttpClient(), provideHttpClientTesting()]
        });

        service = TestBed.inject(CountryService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    describe('getCountries', () => {
    it('should send a GET request to the correct URL', () => {
      const mockCountries: Country[] = [
        { ctyid: 'HU', ctyname: 'Magyarország', ctyregion: 1 },
        { ctyid: 'DE', ctyname: 'Németország', ctycapital: 'Berlin', ctyregion: 1 }
      ];

      service.getCountries().subscribe(countries => {
        expect(countries).toEqual(mockCountries);
        expect(countries.length).toBe(2);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('GET');
      req.flush(mockCountries);
    });

    it('should propagate an error if the request fails', () => {
      service.getCountries().subscribe({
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

  describe('getCountry', () => {
    it('should send a GET request to the correct URL with the id', () => {
      const mockCountry: Country = { ctyid: 'HU', ctyname: 'Magyarország', ctyregion: 1 };

      service.getCountry('HU').subscribe(country => {
        expect(country).toEqual(mockCountry);
      });

      const req = httpMock.expectOne(`${apiUrl}/HU`);
      expect(req.request.method).toBe('GET');
      req.flush(mockCountry);
    });
  });

  describe('addCountry', () => {
    it('should send a POST request with the country in the body', () => {
      const newCountry: Country = { ctyid: 'FR', ctyname: 'Franciaország', ctyregion: 1 };

      service.addCountry(newCountry).subscribe(result => {
        expect(result).toEqual(newCountry);
      });

      const req = httpMock.expectOne(apiUrl);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(newCountry);
      req.flush(newCountry);
    });
  });

  describe('updateCountry', () => {
    it('should send a PUT request to the correct URL', () => {
      const updatedCountry: Country = { ctyid: 'HU', ctyname: 'Magyarország mód.', ctyregion: 1 };

      service.updateCountry(updatedCountry).subscribe(result => {
        expect(result).toEqual(updatedCountry);
      });

      const req = httpMock.expectOne(`${apiUrl}/HU`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedCountry);
      req.flush(updatedCountry);
    });
  });

  describe('deleteCountry', () => {
    it('should send a DELETE request to the correct URL', () => {
      service.deleteCountry('HU').subscribe();

      const req = httpMock.expectOne(`${apiUrl}/HU`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });

  describe('existsCountry', () => {
    it('should return true when the country exists', () => {
      const mockCountry: Country = { ctyid: 'HU', ctyname: 'Magyarország', ctyregion: 1 };

      service.existsCountry('HU').subscribe(exists => {
        expect(exists).toBe(true);
      });

      const req = httpMock.expectOne(`${apiUrl}/HU`);
      req.flush(mockCountry);
    });

    it('should return false when the country does not exist (404)', () => {
      service.existsCountry('ZZ').subscribe(exists => {
        expect(exists).toBe(false);
      });

      const req = httpMock.expectOne(`${apiUrl}/ZZ`);
      req.flush('Not found', { status: 404, statusText: 'Not Found' });
    });

    it('should return false when the request fails for any other reason', () => {
      service.existsCountry('YY').subscribe(exists => {
        expect(exists).toBe(false);
      });

      const req = httpMock.expectOne(`${apiUrl}/YY`);
      req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    });
  });
});
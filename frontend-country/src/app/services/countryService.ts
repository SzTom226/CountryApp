import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable, map, of, catchError } from "rxjs";
import { Country } from "../models/country";
import { environment } from "../../environments/environment";

@Injectable({ providedIn: 'root'})
export class CountryService {
    private apiUrl = `${environment.apiUrl}/v2/countries`;

    constructor(private http: HttpClient){}

    getCountries(): Observable<Country[]> {
        return this.http.get<Country[]>(this.apiUrl);
    }

    getCountry(ctyid: string): Observable<Country> {
        return this.http.get<Country>(`${this.apiUrl}/${ctyid}`);
    }

    addCountry(country: Country): Observable<Country> {
        return this.http.post<Country>(this.apiUrl, country);
    }

    updateCountry(country: Country): Observable<Country> {
        return this.http.put<Country>(`${this.apiUrl}/${country.ctyid}`, country);
    }

    deleteCountry(ctyid: string): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${ctyid}`)
    }

    existsCountry(ctyid: string): Observable<boolean> {
        return this.http.get<Country>(`${this.apiUrl}/${ctyid}`).pipe(
            map(() => true),
            catchError(() => of(false))
        );
    }
}
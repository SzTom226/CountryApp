import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

@Injectable({providedIn: 'root'})
export class AssistantService {
    private apiUrl = `${environment.apiUrl}/assistant`;

    constructor(private http: HttpClient) {}

    chat(prompt: string, history: ChatMessage[]): Observable<{ reply: string }> {
        return this.http.post<{ reply: string }>(`${this.apiUrl}/chat`, { prompt, history });
    }
}
import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SignalrService {
    private hubConnection!: signalR.HubConnection;
    public countriesChanged$ = new Subject<void>();

    public startConnection(): void {
        this.hubConnection = new signalR.HubConnectionBuilder().withUrl(environment.signalrUrl).withAutomaticReconnect().build();
        this.hubConnection.start().then(
            () => console.log('SignalR kapcsolat létrejött')).catch(err => console.error('SignalR kapcsolódási hiba: ', err));
        this.hubConnection.on('countriesChanged', () => {this.countriesChanged$.next()});
    }
}
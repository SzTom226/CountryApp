import { bootstrapApplication } from '@angular/platform-browser';
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, RowSelectionOptions  } from 'ag-grid-community';
import { forkJoin, Subscription } from 'rxjs';

import { CountryService } from './app/services/countryService';
import { RegionService } from './app/services/regionService';
import { SignalrService } from './app/services/signalr.service';

import { Country } from './app/models/country';
import { Region } from './app/models/region';

import { CountryDialogComponent } from './app/dialogs/new-country.component';
import { EditCountryDialogComponent } from './app/dialogs/edit-country.component';
import { RegionDialogComponent } from './app/dialogs/new-region.component';
import { EditRegionDialogComponent } from './app/dialogs/edit-region.component';

import { FormsModule } from '@angular/forms';
import { AssistantService, ChatMessage } from './app/services/assistantService';

import { TtsService } from './app/services/ttsService';
import { SttService } from './app/services/sttService';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    AgGridAngular,
    CountryDialogComponent,
    EditCountryDialogComponent,
    RegionDialogComponent,
    EditRegionDialogComponent,
    FormsModule
  ],
  styles: [`
    .grid-container { padding: 20px; }
    .action-buttons { margin-bottom: 15px; display: flex; gap: 10px; justify-content: center; align-items: center; }
    .btn { padding: 8px 16px; font-size: 14px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
    .btn:disabled { background-color: #cccccc !important; cursor: not-allowed; color: #666666; }
    .btn-new { background-color: #28a745; color: white; }
    .btn-edit { background-color: #ffc107; color: #212529; }
    .btn-delete { background-color: #dc3545; color: white; }
    .chat-container {
      max-width: 900px;
      margin: 0 auto 20px auto;
      padding: 15px;
      border: 1px solid #ddd;
      border-radius: 8px;
      background: #f9f9f9;
    }
    .chat-input-row { display: flex; gap: 10px; }
    .chat-input-row input {
      flex: 1;
      padding: 10px;
      font-size: 14px;
      border: 1px solid #ccc;
      border-radius: 4px;
    }
    .btn-chat { background-color: #6f42c1; color: white; }
    .chat-reply {
      margin-top: 10px;
      padding: 10px;
      background: white;
      border-radius: 4px;
      white-space: pre-wrap;
      font-size: 14px;
    }
    .chat-loading { color: #666; font-style: italic; margin-top: 10px; }
    .btn-mute {
      background-color: #6c757d;
      color: white;
      font-size: 16px;
      transition: background-color 0.2s ease, transform 0.1s ease;
    }
    .btn-mute:active {
      transform: scale(0.92);
    }
    .btn-mute.muted {
      background-color: #dc3545;
    }
    .btn-mic {
      background-color: #17a2b8;
      color: white;
      font-size: 16px;
      transition: background-color 0.2s ease, transform 0.1s ease;
    }
    .btn-mic:active {
      transform: scale(0.92);
    }
    .btn-mic.recording {
      background-color: #dc3545;
      animation: pulse 1.2s infinite;
    }
    @keyframes pulse {
      0%   { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0.6); }
      70%  { box-shadow: 0 0 0 10px rgba(220, 53, 69, 0); }
      100% { box-shadow: 0 0 0 0 rgba(220, 53, 69, 0); }
    }
    .btn-capital {
      background-color: #e9ecef;
      color: #212529;
      transition: background-color 0.2s ease;
    }
    .btn-capital.active {
      background-color: #007bff;
      color: white;
    }
  `],
  template: `
    <div class="grid-container">

      <div class="chat-container">
        <div class="chat-input-row">
          <input type="text" [(ngModel)]="chatPrompt" (keyup.enter)="onSendChat()" placeholder="..." />
          <button class="btn btn-mic" *ngIf="sttService.supported()" (click)="onMicClick()" [class.recording]="sttService.listening()">
            {{ sttService.listening() ? '⏺️' : '🎤' }}
          </button>
          <button class="btn btn-chat" [disabled]="chatLoading || !chatPrompt.trim()" (click)="onSendChat()">Küldés</button>
          <button class="btn btn-mute" [class.muted]="ttsService.muted()" (click)="onStopSpeaking()">
            {{ ttsService.muted() ? '🔇' : '🔊' }}
          </button>
          <button class="btn" (click)="onClearChat()" title="Beszélgetés törlése" *ngIf="chatHistory.length > 0">
            🗑️
          </button>
        </div>
        <div class="chat-loading" *ngIf="chatLoading">Gemini dolgozik a kérésen...</div>
        <div class="chat-reply" *ngIf="chatReply">{{ chatReply }}</div>
      </div>

      <div class="action-buttons">
        <button class="btn btn-new" (click)="onNew()">
          {{ currentView === 'countries' ? 'Új ország' : 'Új régió' }}
        </button>
        <button class="btn btn-edit" [disabled]="!canEditOrDelete()" (click)="onEdit()">Szerkesztés</button>
        <button class="btn btn-delete" [disabled]="!canEditOrDelete()" (click)="onDelete()">Törlés</button>
        <button class="btn" (click)="toggleTable()">
          {{ currentView === 'countries' ? 'Régiók' : 'Országok' }}
        </button>
        <button
          class="btn btn-capital"
          [class.active]="showCapital"
          [disabled]="currentView !== 'countries'"
          (click)="toggleCapitalColumn()"
        >
          {{ showCapital ? 'Főváros elrejtése' : 'Főváros megjelenítése' }}
        </button>
      </div>

      <div class="ag-theme-quartz" style="height: 400px; width: 100%;">
        <ag-grid-angular
          style="width: 100%; height: 100%;"
          [columnDefs]="colDefs"
          [rowData]="rowData"
          [pagination]="true"
          [rowSelection]="rowSelectionOptions"
          (gridReady)="onGridReady($event)"
          (rowClicked)="onRowClicked($event)">
        </ag-grid-angular>
      </div>
    </div>

    <app-country-dialog
      [isOpen]="isNewModalOpen"
      [regions]="regionsList"
      (closeDialog)="handleNewDialogClose($event)">
    </app-country-dialog>

    <app-edit-country-dialog
      [isOpen]="isEditModalOpen"
      [regions]="regionsList"
      [country]="selectedRow"
      (closeDialog)="handleEditDialogClose($event)">
    </app-edit-country-dialog>

    <app-region-dialog
      [isOpen]="isNewRegionModalOpen"
      (closeDialog)="handleNewRegionDialogClose($event)">
    </app-region-dialog>

    <app-edit-region-dialog
      [isOpen]="isEditRegionModalOpen"
      [region]="selectedRegion"
      (closeDialog)="handleEditRegionDialogClose($event)">
    </app-edit-region-dialog>
  `
})
export class App implements OnInit, OnDestroy {

  chatPrompt = '';
  chatReply = '';
  chatLoading = false;
  chatHistory: ChatMessage[] = [];

  rowData: any[] = [];

  countriesList: Country[] = [];
  regionsList: Region[] = [];

  selectedRow: Country | null = null;
  selectedRegion: Region | null = null;

  isNewModalOpen = false;
  isEditModalOpen = false;
  isNewRegionModalOpen = false;
  isEditRegionModalOpen = false;
  showCapital = false;

  currentView: 'countries' | 'regions' = 'countries';

  private gridApi: any;
  private signalrSub?: Subscription;

  rowSelectionOptions: RowSelectionOptions = {
    mode: 'singleRow',
    enableClickSelection: true
  };

  countrycolDefs: ColDef<Country>[] = [
    { field: 'ctyid', headerName: 'Országkód', width: 120 },
    { field: 'ctyname', headerName: 'Ország', flex: 1 },
    {
      field: 'ctyregion',
      headerName: 'Régió',
      width: 150,
      valueGetter: (params) => {
        const region = this.regionsList.find(r => r.regid === params.data?.ctyregion);
        return region ? region.regname : params.data?.ctyregion;
      }
    }
  ];

  private countryCapitalColDef: ColDef<Country> = {
    field: 'ctycapital',
    headerName: 'Főváros',
    width: 150,
    valueGetter: (params) => params.data?.ctycapital || '—'
  };

  regionColDefs: ColDef[] = [
    { field: 'regid', headerName: 'Régiókód', width: 150 },
    { field: 'regname', headerName: 'Régió neve', flex: 1 }
  ];

  toggleCapitalColumn(): void {
    this.showCapital = !this.showCapital;
    this.rebuildCountryColDefs();
    this.updateGrid();
  }

  private rebuildCountryColDefs(): void {
    const baseCols = [
      { field: 'ctyid', headerName: 'Országkód', width: 120 },
      { field: 'ctyname', headerName: 'Ország', flex: 1 }
    ];

    if (this.showCapital) {
      baseCols.push(this.countryCapitalColDef as any);
    }

    baseCols.push({
      field: 'ctyregion',
      headerName: 'Régió',
      width: 150,
      valueGetter: (params: any) => {
        const region = this.regionsList.find(r => r.regid === params.data?.ctyregion);
        return region ? region.regname : params.data?.ctyregion;
      }
    } as any);

    this.countrycolDefs = baseCols as ColDef<Country>[];

    if (this.currentView === 'countries') {
      this.colDefs = this.countrycolDefs;
    }
  }

  colDefs = this.countrycolDefs;

  constructor(
    private countryService: CountryService,
    private regionService: RegionService,
    private signalrService: SignalrService,
    private assistantService: AssistantService,
    private cdr: ChangeDetectorRef,
    public ttsService: TtsService,
    public sttService: SttService
  ) { }

  canEditOrDelete(): boolean {
    return this.currentView === 'countries'
      ? !!this.selectedRow
      : !!this.selectedRegion;
  }

  async onMicClick(): Promise<void> {
    if (this.sttService.listening()) {
        this.sttService.stopListening();
        return;
    }

    const isBrave = await this.sttService.isBraveBrowser();
    if (isBrave) {
        this.chatReply = 'A hangfelismerés a Brave böngészőben jellemzően nem működik (adatvédelmi korlátozás miatt). Próbáld Chrome-ban vagy Edge-ben, vagy írd be a kérésed kézzel.';
        this.cdr.detectChanges();
        return;
    }

    this.sttService.startListening(
        (transcript) => {
            this.chatPrompt = transcript;
            this.cdr.detectChanges();
        },
        (error) => {
            this.chatReply = `Beszédfelismerési hiba: ${error}`;
            this.cdr.detectChanges();
        }
    );
  }

  onSendChat(): void {
    if (!this.chatPrompt.trim()) return;

    const promptText = this.chatPrompt;
    this.chatLoading = true;
    this.chatReply = '';

    this.assistantService.chat(promptText, this.chatHistory).subscribe({
      next: (res) => {
        this.chatHistory.push({ role: 'user', text: promptText });
        this.chatHistory.push({ role: 'model', text: res.reply });

        const maxHistoryMessages = 20;
        if (this.chatHistory.length > maxHistoryMessages) {
          this.chatHistory = this.chatHistory.slice(-maxHistoryMessages);
        }

        this.chatReply = res.reply;
        this.chatLoading = false;
        this.chatPrompt = '';
        this.cdr.detectChanges();

        this.ttsService.speak(res.reply);
      },
      error: (err) => {
        this.chatReply = `Hiba történt: ${err.error?.error ?? err.message}`;
        this.chatLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onClearChat(): void {
    this.chatHistory = [];
    this.chatReply = '';
  }

  onStopSpeaking(): void {
    this.ttsService.toggleMute();
  }

  ngOnInit(): void {
    this.loadData();

    this.signalrService.startConnection();
    this.signalrSub = this.signalrService.countriesChanged$.subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    this.signalrSub?.unsubscribe();
    this.ttsService.stop();
  }

  private loadData(): void {
    forkJoin({
      countries: this.countryService.getCountries(),
      regions: this.regionService.getRegions()
    }).subscribe({
      next: ({ countries, regions }) => {
        this.countriesList = countries;
        this.regionsList = regions;

        if (this.selectedRow) {
          this.selectedRow = this.countriesList.find(c => c.ctyid === this.selectedRow?.ctyid) ?? null;
        }

        if (this.selectedRegion) {
          this.selectedRegion = this.regionsList.find(r => r.regid === this.selectedRegion?.regid) ?? null;
        }

        this.updateGrid();
      },
      error: (err) => console.error(err)
    });
  }

  onGridReady(params: any): void {
    this.gridApi = params.api;
    this.updateGrid();
  }

  private updateGrid(): void {
    if (!this.gridApi) return;

    this.gridApi.setGridOption(
      'rowData',
      this.currentView === 'countries'
        ? this.countriesList
        : this.regionsList
    );

    this.gridApi.setGridOption('columnDefs', this.colDefs);
  }

  toggleTable(): void {
    this.selectedRow = null;
    this.selectedRegion = null;

    this.currentView =
      this.currentView === 'countries' ? 'regions' : 'countries';

    this.colDefs =
      this.currentView === 'countries'
        ? this.countrycolDefs
        : this.regionColDefs;

    this.updateGrid();
  }

  onRowClicked(event: any): void {
    if (this.currentView === 'countries') {
      this.selectedRow = event.data;
    } else {
      this.selectedRegion = event.data;
    }
  }

  onNew(): void {
    if (this.currentView === 'countries') {
      this.isNewModalOpen = true;
    } else {
      this.isNewRegionModalOpen = true;
    }
  }

  onEdit(): void {
    if (this.currentView === 'countries') {
      if (this.selectedRow) this.isEditModalOpen = true;
    } else {
      if (this.selectedRegion) this.isEditRegionModalOpen = true;
    }
  }

  onDelete(): void {
    if (this.currentView === 'countries') {
      this.deleteCountry();
    } else {
      this.deleteRegion();
    }
  }

  private deleteCountry(): void {
    if (!this.selectedRow) return;

    const id = this.selectedRow.ctyid;

    if (confirm('Biztos törlöd?')) {
      this.countryService.deleteCountry(id).subscribe({
        next: () => {
          this.countriesList = this.countriesList.filter(c => c.ctyid != id);
          this.selectedRow = null;
          this.updateGrid();
        },
        error: (err) => console.error(err)
      });
    }
  }

  private deleteRegion(): void {
    if (!this.selectedRegion) return;

    const id = this.selectedRegion.regid;

    if (confirm('Biztos törlöd ezt a régiót?')) {
      this.regionService.deleteRegion(id).subscribe({
        next: () => {
          this.regionsList = this.regionsList.filter(r => r.regid !== id);
          this.selectedRegion = null;
          this.updateGrid();
        },
        error: (err) => {
          // A backend 400-at ad vissza, ha még vannak országok ebben a régióban
          const message = err.error ?? 'Hiba történt a régió törlése közben.';
          alert(message);
        }
      });
    }
  }

  handleNewDialogClose(country: Country | null): void {
    this.isNewModalOpen = false;

    if (!country) return;

    this.countryService.addCountry(country).subscribe({
      next: (saved) => {
        this.countriesList = [...this.countriesList, saved];
        this.updateGrid();
      }
    });
  }

  handleEditDialogClose(country: Country | null): void {
    this.isEditModalOpen = false;

    if (!country) return;

    this.countryService.updateCountry(country).subscribe({
      next: (updated) => {
        this.countriesList = this.countriesList.map(c =>
          c.ctyid === updated.ctyid ? updated : c
        );
        this.selectedRow = null;
        this.updateGrid();
      }
    });
  }

  handleNewRegionDialogClose(region: Region | null): void {
    this.isNewRegionModalOpen = false;

    if (!region) return;

    this.regionService.addRegion(region).subscribe({
      next: (saved) => {
        this.regionsList = [...this.regionsList, saved];
        this.updateGrid();
      }
    });
  }

  handleEditRegionDialogClose(region: Region | null): void {
    this.isEditRegionModalOpen = false;

    if (!region) return;

    this.regionService.updateRegion(region).subscribe({
      next: (updated) => {
        this.regionsList = this.regionsList.map(r =>
          r.regid === updated.regid ? updated : r
        );
        this.selectedRegion = null;
        this.updateGrid();
      }
    });
  }
}

bootstrapApplication(App);
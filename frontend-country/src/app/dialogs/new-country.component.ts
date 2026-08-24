import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Country } from '../models/country';
import { Region } from '../models/region';

@Component({
  selector: 'app-country-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" *ngIf="isOpen">
      <div class="modal-content">
        <h2>Új ország hozzáadása</h2>

        <form [formGroup]="countryForm" (ngSubmit)="onSave()">

          <div class="form-group">
            <label>Országkód (2 karakter) *</label>
            <input type="text" formControlName="ctyid" maxlength="2">
          </div>

          <div class="form-group">
            <label>Ország neve (max. 50 karakter)*</label>
            <input type="text" formControlName="ctyname" maxlength="50">
          </div>

          <div class="form-group">
            <label>Főváros (max. 50 karakter)<span class="hint"></span></label>
            <input type="text" formControlName="ctycapital" maxlength="50">
          </div>

          <div class="form-group">
            <label>Régió *</label>
            <select formControlName="ctyRegion">
              <option [ngValue]="null" disabled>Válassz...</option>
              <option *ngFor="let region of regions" [ngValue]="region.regid">
                {{ region.regname }}
              </option>
            </select>
          </div>

          <div class="modal-actions">
            <button class="btn btn-cancel" type="button" (click)="onCancel()">Mégse</button>
            <button class="btn btn-save" type="submit" [disabled]="countryForm.invalid">Mentés</button>
          </div>

        </form>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex; justify-content: center; align-items: center; z-index: 1000;
    }
    .modal-content {
      background: white; padding: 25px; border-radius: 8px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2); width: 100%; max-width: 400px;
    }
    .form-group { margin-bottom: 15px; display: flex; flex-direction: column; gap: 5px; }
    .form-group input, .form-group select { padding: 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .modal-actions button { padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
    .btn-cancel { background-color: #e0e0e0; color: #333; }
    .btn-save { background-color: #007bff; color: white; }
    .btn-save:disabled { background-color: #cccccc; cursor: not-allowed; }
    .hint { font-size: 12px; color: #666; font-weight: normal; }
  `]
})
export class CountryDialogComponent {
  @Input() isOpen = false;
  @Input() regions: Region[] = [];
  @Output() closeDialog = new EventEmitter<Country | null>();

  countryForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.countryForm = this.fb.group({
      ctyid: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
      ctyname: ['', [Validators.required, Validators.maxLength(50)]],
      ctycapital: ['', [Validators.maxLength(50)]],
      ctyRegion: [null, [Validators.required]]
    });
  }

  onCancel(): void {
    this.countryForm.reset();
    this.closeDialog.emit(null);
  }

  onSave(): void {
    if (this.countryForm.valid) {
      const form = this.countryForm.value;

      const newCountry: Country = {
        ctyid: String(form.ctyid),
        ctyname: form.ctyname,
        ctycapital: form.ctycapital?.trim() ? form.ctycapital.trim() : undefined,
        ctyregion: Number(form.ctyRegion)
      };

      this.closeDialog.emit(newCountry);
      this.countryForm.reset();
    }
  }
}
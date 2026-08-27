import { Component, EventEmitter, Output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Region } from '../models/region';

@Component({
  selector: 'app-region-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" *ngIf="isOpen">
      <div class="modal-content">
        <h2>Új régió hozzáadása</h2>

        <form [formGroup]="regionForm" (ngSubmit)="onSave()">

          <div class="form-group">
            <label>Régió neve (max. 50 karakter) *</label>
            <input type="text" formControlName="regname" maxlength="50">
          </div>

          <div class="modal-actions">
            <button class="btn btn-cancel" type="button" (click)="onCancel()">Mégse</button>
            <button class="btn btn-save" type="submit" [disabled]="regionForm.invalid">Mentés</button>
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
    .form-group input { padding: 8px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .modal-actions button { padding: 8px 16px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; }
    .btn-cancel { background-color: #e0e0e0; color: #333; }
    .btn-save { background-color: #007bff; color: white; }
    .btn-save:disabled { background-color: #cccccc; cursor: not-allowed; }
  `]
})
export class RegionDialogComponent {
  @Input() isOpen = false;
  @Output() closeDialog = new EventEmitter<Region | null>();

  regionForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.regionForm = this.fb.group({
      regname: ['', [Validators.required, Validators.maxLength(50)]]
    });
  }

  onCancel(): void {
    this.regionForm.reset();
    this.closeDialog.emit(null);
  }

  onSave(): void {
    if (this.regionForm.valid) {
      const newRegion: Region = {
        regid: 0, // a backend generálja, ez csak placeholder a típus miatt
        regname: this.regionForm.value.regname
      };

      this.closeDialog.emit(newRegion);
      this.regionForm.reset();
    }
  }
}
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Region } from '../models/region';

@Component({
  selector: 'app-edit-region-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" *ngIf="isOpen">
      <div class="modal-content">
        <h2>Régió szerkesztése</h2>

        <form [formGroup]="editForm" (ngSubmit)="onSave()">

          <div class="form-group">
            <label>Régiókód</label>
            <input [value]="region?.regid" disabled>
          </div>

          <div class="form-group">
            <label>Régió neve (max. 50 karakter)</label>
            <input formControlName="regname" maxlength="50">
          </div>

          <div class="modal-actions">
            <button class="btn btn-cancel" type="button" (click)="onCancel()">Mégse</button>
            <button class="btn btn-save" type="submit" [disabled]="editForm.invalid">Mentés</button>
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
export class EditRegionDialogComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() region: Region | null = null;
  @Output() closeDialog = new EventEmitter<Region | null>();

  editForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.editForm = this.fb.group({
      regname: ['', [Validators.required, Validators.maxLength(50)]]
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.isOpen && this.region) {
      this.editForm.patchValue({
        regname: this.region.regname
      });
    }
  }

  onCancel(): void {
    this.closeDialog.emit(null);
  }

  onSave(): void {
    if (this.editForm.valid && this.region) {
      const updatedRegion: Region = {
        regid: this.region.regid,
        regname: this.editForm.value.regname
      };

      this.closeDialog.emit(updatedRegion);
    }
  }
}
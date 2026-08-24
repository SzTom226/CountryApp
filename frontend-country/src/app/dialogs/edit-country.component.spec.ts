import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { EditCountryDialogComponent } from './edit-country.component';
import { Region } from '../models/region';
import { Country } from '../models/country';

describe('EditCountryDialogComponent', () => {
  let component: EditCountryDialogComponent;
  let fixture: ReturnType<typeof TestBed.createComponent<EditCountryDialogComponent>>;

  const mockRegions: Region[] = [
    { regid: 1, regname: 'Európa' },
    { regid: 2, regname: 'Ázsia' }
  ];

  const mockCountry: Country = {
    ctyid: 'HU',
    ctyname: 'Magyarország',
    ctycapital: 'Budapest',
    ctyregion: 1
  };

  const mockCountryNoCapital: Country = {
    ctyid: 'DE',
    ctyname: 'Németország',
    ctyregion: 1
  };

  async function setupWith(isOpen: boolean, country: Country | null): Promise<void> {
    fixture.componentRef.setInput('regions', mockRegions);
    fixture.componentRef.setInput('isOpen', isOpen);
    fixture.componentRef.setInput('country', country);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditCountryDialogComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditCountryDialogComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not render the modal when isOpen is false', async () => {
    await setupWith(false, mockCountry);
    const backdrop = fixture.nativeElement.querySelector('.modal-backdrop');
    expect(backdrop).toBeNull();
  });

  it('should render the modal when isOpen is true and a country is set', async () => {
    await setupWith(true, mockCountry);
    const backdrop = fixture.nativeElement.querySelector('.modal-backdrop');
    expect(backdrop).not.toBeNull();
  });

  describe('ngOnChanges - form population', () => {
    it('should populate the form fields from the given country', async () => {
      await setupWith(true, mockCountry);
      expect(component.editForm.get('ctyid')?.value).toBe('HU');
      expect(component.editForm.get('ctyname')?.value).toBe('Magyarország');
      expect(component.editForm.get('ctycapital')?.value).toBe('Budapest');
      expect(component.editForm.get('ctyRegion')?.value).toBe(1);
    });

    it('should populate ctycapital as empty string when the country has no capital', async () => {
      await setupWith(true, mockCountryNoCapital);
      expect(component.editForm.get('ctycapital')?.value).toBe('');
    });

    it('should NOT populate the form if isOpen is false, even if a country is provided', async () => {
      await setupWith(false, mockCountry);

      // Az alapértelmezett, üres form-értékeknek kell maradniuk
      expect(component.editForm.get('ctyname')?.value).toBe('');
    });

    it('should NOT populate the form if country is null, even if isOpen is true', async () => {
      await setupWith(true, null);
      expect(component.editForm.get('ctyname')?.value).toBe('');
    });

    it('should have the ctyid field disabled', async () => {
      await setupWith(true, mockCountry);
      expect(component.editForm.get('ctyid')?.disabled).toBe(true);
    });
  });

  describe('form validity', () => {
    it('should be valid after population with a full country', async () => {
      await setupWith(true, mockCountry);
      expect(component.editForm.valid).toBe(true);
    });

    it('should become invalid if ctyname is cleared', async () => {
      await setupWith(true, mockCountry);
      component.editForm.patchValue({ ctyname: '' });
      expect(component.editForm.valid).toBe(false);
    });

    it('should become invalid if ctyname exceeds 50 characters', async () => {
      await setupWith(true, mockCountry);
      component.editForm.patchValue({ ctyname: 'A'.repeat(51) });
      expect(component.editForm.get('ctyname')?.valid).toBe(false);
    });

    it('should become invalid if ctycapital exceeds 50 characters', async () => {
      await setupWith(true, mockCountry);
      component.editForm.patchValue({ ctycapital: 'A'.repeat(51) });
      expect(component.editForm.get('ctycapital')?.valid).toBe(false);
    });

    it('should remain valid if ctycapital is cleared to empty (not required)', async () => {
      await setupWith(true, mockCountry);
      component.editForm.patchValue({ ctycapital: '' });
      expect(component.editForm.valid).toBe(true);
    });
  });

  describe('onSave', () => {
    it('should emit the updated country with the ORIGINAL ctyid (not from the disabled field)', async () => {
      await setupWith(true, mockCountry);
      let emitted: Country | null | undefined;
      component.closeDialog.subscribe(value => (emitted = value));
      component.editForm.patchValue({ ctyname: 'Magyarország mód.' });
      component.onSave();

      expect(emitted).toEqual({
        ctyid: 'HU',
        ctyname: 'Magyarország mód.',
        ctycapital: 'Budapest',
        ctyregion: 1
      });
    });

    it('should emit ctycapital as undefined when cleared to empty', async () => {
      await setupWith(true, mockCountry);
      let emitted: Country | null | undefined;
      component.closeDialog.subscribe(value => (emitted = value));
      component.editForm.patchValue({ ctycapital: '' });
      component.onSave();
      expect(emitted?.ctycapital).toBeUndefined();
    });

    it('should trim whitespace from ctycapital before emitting', async () => {
      await setupWith(true, mockCountry);
      let emitted: Country | null | undefined;
      component.closeDialog.subscribe(value => (emitted = value));
      component.editForm.patchValue({ ctycapital: '  Debrecen  ' });
      component.onSave();
      expect(emitted?.ctycapital).toBe('Debrecen');
    });

    it('should NOT emit if the form is invalid', async () => {
      await setupWith(true, mockCountry);
      let emitCount = 0;
      component.closeDialog.subscribe(() => emitCount++);
      component.editForm.patchValue({ ctyname: '' }); // invalid
      component.onSave();
      expect(emitCount).toBe(0);
    });

    it('should NOT emit if country is null (edge case safety)', async () => {
      await setupWith(true, mockCountry);

      // Manuálisan nullázzuk a country-t, mielőtt onSave-et hívnánk -
      // dokumentálja az onSave() belső null-check védelmét.
      (component as any).country = null;
      let emitCount = 0;
      component.closeDialog.subscribe(() => emitCount++);
      component.onSave();
      expect(emitCount).toBe(0);
    });
  });

  describe('onCancel', () => {
    it('should emit null', async () => {
      await setupWith(true, mockCountry);
      let emitted: Country | null | undefined = undefined;
      component.closeDialog.subscribe(value => (emitted = value));
      component.onCancel();
      expect(emitted).toBeNull();
    });
  });
});
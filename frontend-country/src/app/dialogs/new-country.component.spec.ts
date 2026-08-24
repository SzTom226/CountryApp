import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';
import { CountryDialogComponent } from './new-country.component';
import { Region } from '../models/region';
import { Country } from '../models/country';

describe('CountryDialogComponent', () => {
  let component: CountryDialogComponent;
  let fixture: ReturnType<typeof TestBed.createComponent<CountryDialogComponent>>;

  const mockRegions: Region[] = [
    { regid: 1, regname: 'Európa' },
    { regid: 2, regname: 'Ázsia' }
  ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [CountryDialogComponent]
        }).compileComponents();

        fixture = TestBed.createComponent(CountryDialogComponent);
        component = fixture.componentInstance;
        fixture.componentRef.setInput('regions', mockRegions);
        fixture.detectChanges();
        await fixture.whenStable();
    });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

    it('should not render the modal when isOpen is false', async () => {
        fixture.componentRef.setInput('isOpen', false);
        fixture.detectChanges();
        await fixture.whenStable();

        const backdrop = fixture.nativeElement.querySelector('.modal-backdrop');
        expect(backdrop).toBeNull();
    });

    it('should render the modal when isOpen is true', async () => {
        fixture.componentRef.setInput('isOpen', true);
        fixture.detectChanges();
        await fixture.whenStable();

        const backdrop = fixture.nativeElement.querySelector('.modal-backdrop');
        expect(backdrop).not.toBeNull();
    });

    it('should render one option per region plus the placeholder', async () => {
        fixture.componentRef.setInput('isOpen', true);
        fixture.detectChanges();
        await fixture.whenStable();

        const options = fixture.nativeElement.querySelectorAll('select option');
        // +1 a "Válassz..." placeholder miatt
        expect(options.length).toBe(mockRegions.length + 1);
    });

  describe('form validity', () => {
    it('should be invalid when empty (initial state)', () => {
      expect(component.countryForm.valid).toBe(false);
    });

    it('should be invalid if ctyid is missing', () => {
      component.countryForm.patchValue({
        ctyid: '',
        ctyname: 'Teszt Ország',
        ctyRegion: 1
      });

      expect(component.countryForm.valid).toBe(false);
    });

    it('should be invalid if ctyid is only 1 character', () => {
      component.countryForm.patchValue({
        ctyid: 'X',
        ctyname: 'Teszt Ország',
        ctyRegion: 1
      });

      expect(component.countryForm.get('ctyid')?.valid).toBe(false);
    });

    it('should be invalid if ctyid is 3 characters', () => {
      component.countryForm.patchValue({
        ctyid: 'XYZ',
        ctyname: 'Teszt Ország',
        ctyRegion: 1
      });

      expect(component.countryForm.get('ctyid')?.valid).toBe(false);
    });

    it('should be invalid if ctyname is missing', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: '',
        ctyRegion: 1
      });

      expect(component.countryForm.valid).toBe(false);
    });

    it('should be invalid if ctyname exceeds 50 characters', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: 'A'.repeat(51),
        ctyRegion: 1
      });

      expect(component.countryForm.get('ctyname')?.valid).toBe(false);
    });

    it('should be invalid if ctyRegion is not selected', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: 'Teszt Ország',
        ctyRegion: null
      });

      expect(component.countryForm.valid).toBe(false);
    });

    it('should be VALID with all required fields filled and NO capital', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: 'Teszt Ország',
        ctycapital: '',
        ctyRegion: 1
      });

      expect(component.countryForm.valid).toBe(true);
    });

    it('should be VALID with all required fields filled AND a capital', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: 'Teszt Ország',
        ctycapital: 'Teszt Főváros',
        ctyRegion: 1
      });

      expect(component.countryForm.valid).toBe(true);
    });

    it('should be invalid if ctycapital exceeds 50 characters', () => {
      component.countryForm.patchValue({
        ctyid: 'XX',
        ctyname: 'Teszt Ország',
        ctycapital: 'A'.repeat(51),
        ctyRegion: 1
      });

      expect(component.countryForm.get('ctycapital')?.valid).toBe(false);
    });
  });

  describe('onSave', () => {
    it('should emit the country and reset the form when valid, WITHOUT capital', () => {
      let emitted: Country | null | undefined;
      component.closeDialog.subscribe(value => (emitted = value));

      component.countryForm.setValue({
        ctyid: 'FR',
        ctyname: 'Franciaország',
        ctycapital: '',
        ctyRegion: 1
      });

      component.onSave();

      expect(emitted).toEqual({
        ctyid: 'FR',
        ctyname: 'Franciaország',
        ctycapital: undefined,
        ctyregion: 1
      });
    });

    it('should emit the country WITH capital when provided', () => {
      let emitted: Country | null | undefined;
      component.closeDialog.subscribe(value => (emitted = value));

      component.countryForm.setValue({
        ctyid: 'FR',
        ctyname: 'Franciaország',
        ctycapital: '  Párizs  ', // szándékos szélső szóközök, trim()-elve kell legyen
        ctyRegion: 1
      });

      component.onSave();

      expect(emitted).toEqual({
        ctyid: 'FR',
        ctyname: 'Franciaország',
        ctycapital: 'Párizs',
        ctyregion: 1
      });
    });

    it('should NOT emit anything if the form is invalid', () => {
      let emitted: Country | null | undefined = undefined;
      let emitCount = 0;
      component.closeDialog.subscribe(value => {
        emitted = value;
        emitCount++;
      });

      component.countryForm.setValue({
        ctyid: '',
        ctyname: '',
        ctycapital: '',
        ctyRegion: null
      });

      component.onSave();

      expect(emitCount).toBe(0);
      expect(emitted).toBeUndefined();
    });

    it('should reset the form after a successful save', () => {
      component.countryForm.setValue({
        ctyid: 'FR',
        ctyname: 'Franciaország',
        ctycapital: 'Párizs',
        ctyRegion: 1
      });

      component.onSave();

      expect(component.countryForm.get('ctyid')?.value).toBeNull();
      expect(component.countryForm.get('ctyname')?.value).toBeNull();
    });
  });

  describe('onCancel', () => {
    it('should emit null', () => {
      let emitted: Country | null | undefined = undefined;
      component.closeDialog.subscribe(value => (emitted = value));

      component.onCancel();

      expect(emitted).toBeNull();
    });

    it('should reset the form', () => {
      component.countryForm.patchValue({ ctyid: 'FR', ctyname: 'Franciaország' });

      component.onCancel();

      expect(component.countryForm.get('ctyid')?.value).toBeNull();
    });
  });
});
import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TtsService } from './ttsService';

describe('TtsService', () => {
  let service: TtsService;
  let mockSynth: {
    getVoices: ReturnType<typeof vi.fn>;
    speak: ReturnType<typeof vi.fn>;
    cancel: ReturnType<typeof vi.fn>;
    onvoiceschanged: (() => void) | null;
  };

  beforeEach(() => {
    // Mock hangok listája - egy magyar, egy angol
    const mockVoices = [
      { lang: 'en-US', name: 'English Voice' } as SpeechSynthesisVoice,
      { lang: 'hu-HU', name: 'Hungarian Voice' } as SpeechSynthesisVoice
    ];

    mockSynth = {
      getVoices: vi.fn(() => mockVoices),
      speak: vi.fn(),
      cancel: vi.fn(),
      onvoiceschanged: null
    };

    // window.speechSynthesis mockolása a service konstruktora előtt
    Object.defineProperty(window, 'speechSynthesis', {
      value: mockSynth,
      writable: true,
      configurable: true
    });

    // SpeechSynthesisUtterance mock konstruktor
    // SpeechSynthesisUtterance mock konstruktor - class-ként, hogy 'new'-val hívható legyen
    class MockSpeechSynthesisUtterance {
    text: string;
    lang = '';
    voice: SpeechSynthesisVoice | null = null;
    rate = 1;
    pitch = 1;

    constructor(text: string) {
        this.text = text;
    }
    }

    (window as any).SpeechSynthesisUtterance = vi.fn(MockSpeechSynthesisUtterance);

    TestBed.configureTestingModule({
      providers: [TtsService]
    });

    service = TestBed.inject(TtsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start unmuted by default', () => {
    expect(service.muted()).toBe(false);
  });

  it('should select the Hungarian voice if available', () => {
    // A konstruktor a beforeEach-ben már lefutott, a getVoices()-t meg kellett hívja
    expect(mockSynth.getVoices).toHaveBeenCalled();
  });

  describe('speak', () => {
    it('should call synth.speak with the given text when not muted', () => {
      service.speak('Szia világ');

      expect(mockSynth.cancel).toHaveBeenCalled();
      expect(mockSynth.speak).toHaveBeenCalledTimes(1);

      const utteranceArg = mockSynth.speak.mock.calls[0][0];
      expect(utteranceArg.text).toBe('Szia világ');
      expect(utteranceArg.lang).toBe('hu-HU');
    });

    it('should NOT call synth.speak when muted', () => {
      service.toggleMute(); // most már muted = true
      mockSynth.speak.mockClear();
      mockSynth.cancel.mockClear();

      service.speak('Ez nem szólalhat meg');

      expect(mockSynth.speak).not.toHaveBeenCalled();
    });

    it('should NOT call synth.speak for empty text', () => {
      service.speak('');

      expect(mockSynth.speak).not.toHaveBeenCalled();
    });

    it('should NOT call synth.speak for whitespace-only text', () => {
      service.speak('    ');

      expect(mockSynth.speak).not.toHaveBeenCalled();
    });

    it('should NOT call synth.speak for null/undefined text', () => {
      service.speak(null as any);
      service.speak(undefined as any);

      expect(mockSynth.speak).not.toHaveBeenCalled();
    });
  });

  describe('toggleMute', () => {
    it('should toggle muted from false to true', () => {
      expect(service.muted()).toBe(false);
      service.toggleMute();
      expect(service.muted()).toBe(true);
    });

    it('should toggle muted from true back to false', () => {
      service.toggleMute();
      service.toggleMute();
      expect(service.muted()).toBe(false);
    });

    it('should cancel any ongoing speech when muting', () => {
      service.toggleMute(); // false -> true (némítás)

      expect(mockSynth.cancel).toHaveBeenCalled();
    });

    it('should NOT necessarily cancel when unmuting', () => {
      service.toggleMute(); // némítás
      mockSynth.cancel.mockClear();

      service.toggleMute(); // visszakapcsolás

      // A jelenlegi implementáció csak némításkor hív cancel()-t, unmute-nál nem -
      // ez a teszt dokumentálja ezt a tényleges viselkedést.
      expect(mockSynth.cancel).not.toHaveBeenCalled();
    });
  });

  describe('stop', () => {
    it('should call synth.cancel', () => {
      service.stop();

      expect(mockSynth.cancel).toHaveBeenCalled();
    });
  });
});
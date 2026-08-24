import { TestBed } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SttService } from './sttService';

describe('SttService', () => {
  let service: SttService;
  let recognitionInstance: any;

  class MockSpeechRecognition {
    lang = '';
    continuous = true;
    interimResults = true;
    maxAlternatives = 5;

    onstart: (() => void) | null = null;
    onresult: ((event: any) => void) | null = null;
    onerror: ((event: any) => void) | null = null;
    onend: (() => void) | null = null;
    onspeechend: (() => void) | null = null;
    onnomatch: (() => void) | null = null;

    start = vi.fn();
    stop = vi.fn();

    constructor() {
      recognitionInstance = this;
    }
  }

  function setupService(withSpeechRecognition = true): void {
    if (withSpeechRecognition) {
      (window as any).SpeechRecognition = MockSpeechRecognition;
      delete (window as any).webkitSpeechRecognition;
    } else {
      delete (window as any).SpeechRecognition;
      delete (window as any).webkitSpeechRecognition;
    }

    TestBed.configureTestingModule({
      providers: [SttService]
    });

    service = TestBed.inject(SttService);
  }

  beforeEach(() => {
    recognitionInstance = null;
  });

  it('should be created and supported when SpeechRecognition exists', () => {
    setupService(true);

    expect(service).toBeTruthy();
    expect(service.supported()).toBe(true);
  });

  it('should be unsupported when neither SpeechRecognition nor webkitSpeechRecognition exist', () => {
    setupService(false);

    expect(service.supported()).toBe(false);
  });

  it('should configure the recognition instance with Hungarian, single-shot settings', () => {
    setupService(true);

    expect(recognitionInstance.lang).toBe('hu-HU');
    expect(recognitionInstance.continuous).toBe(false);
    expect(recognitionInstance.interimResults).toBe(false);
    expect(recognitionInstance.maxAlternatives).toBe(1);
  });

  describe('startListening', () => {
    it('should do nothing if not supported', () => {
      setupService(false);
      const onResult = vi.fn();

      service.startListening(onResult);

      expect(service.listening()).toBe(false);
    });

    it('should do nothing if already listening', () => {
      setupService(true);
      const onResult = vi.fn();

      service.startListening(onResult);
      recognitionInstance.start.mockClear();

      service.startListening(onResult); // második hívás, még mindig "listening"

      expect(recognitionInstance.start).not.toHaveBeenCalled();
    });

    it('should set listening to true and call recognition.start()', () => {
      setupService(true);
      const onResult = vi.fn();

      service.startListening(onResult);

      expect(service.listening()).toBe(true);
      expect(recognitionInstance.start).toHaveBeenCalledTimes(1);
    });

    it('should call onResult with the transcript when a valid result arrives', () => {
      setupService(true);
      const onResult = vi.fn();

      service.startListening(onResult);

      recognitionInstance.onresult({
        results: [[{ transcript: 'szia világ' }]]
      });

      expect(onResult).toHaveBeenCalledWith('szia világ');
      expect(service.listening()).toBe(false);
    });

    it('should NOT call onResult when results are empty/malformed', () => {
      setupService(true);
      const onResult = vi.fn();

      service.startListening(onResult);

      recognitionInstance.onresult({ results: [] });

      expect(onResult).not.toHaveBeenCalled();
    });

    it('should call onError with the error code when recognition errors out', () => {
      setupService(true);
      const onResult = vi.fn();
      const onError = vi.fn();

      service.startListening(onResult, onError);

      recognitionInstance.onerror({ error: 'network' });

      expect(onError).toHaveBeenCalledWith('network');
      expect(service.listening()).toBe(false);
    });

    it('should call onError with "no-speech" if onend fires without a prior result', () => {
      setupService(true);
      const onResult = vi.fn();
      const onError = vi.fn();

      service.startListening(onResult, onError);

      recognitionInstance.onend();

      expect(onError).toHaveBeenCalledWith('no-speech');
    });

    it('should NOT call onError on onend if a result was already received', () => {
      setupService(true);
      const onResult = vi.fn();
      const onError = vi.fn();

      service.startListening(onResult, onError);

      recognitionInstance.onresult({ results: [[{ transcript: 'teszt' }]] });
      onError.mockClear();

      recognitionInstance.onend();

      expect(onError).not.toHaveBeenCalled();
    });

    it('should NOT call onError on onend if an error was already received', () => {
      setupService(true);
      const onResult = vi.fn();
      const onError = vi.fn();

      service.startListening(onResult, onError);

      recognitionInstance.onerror({ error: 'network' });
      onError.mockClear();

      recognitionInstance.onend();

      expect(onError).not.toHaveBeenCalled();
    });
  });

  describe('stopListening', () => {
    it('should call recognition.stop() when currently listening', () => {
      setupService(true);
      service.startListening(vi.fn());

      service.stopListening();

      expect(recognitionInstance.stop).toHaveBeenCalledTimes(1);
    });

    it('should NOT call recognition.stop() when not listening', () => {
      setupService(true);

      service.stopListening();

      expect(recognitionInstance.stop).not.toHaveBeenCalled();
    });
  });

  describe('isBraveBrowser', () => {
    it('should return true when navigator.brave.isBrave() resolves true', async () => {
      setupService(true);
      (navigator as any).brave = { isBrave: vi.fn().mockResolvedValue(true) };

      const result = await service.isBraveBrowser();

      expect(result).toBe(true);

      delete (navigator as any).brave;
    });

    it('should return false when navigator.brave does not exist', async () => {
      setupService(true);
      delete (navigator as any).brave;

      const result = await service.isBraveBrowser();

      expect(result).toBe(false);
    });
  });
});
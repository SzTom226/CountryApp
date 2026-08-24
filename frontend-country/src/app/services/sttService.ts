import { Injectable, signal, NgZone, InjectionToken } from "@angular/core";

@Injectable({ providedIn: 'root' })
export class SttService {
    private recognition: any;
    public listening = signal(false);
    public supported = signal(true);
    private resultReceived = false;

    constructor(private zone: NgZone) {
        const SpeechRecognition = (window as any).SpeechRecognition
            || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            this.supported.set(false);
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.lang = 'hu-HU';
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;
    }

    async isBraveBrowser(): Promise<boolean> {
        return !!(navigator as any).brave && await (navigator as any).brave.isBrave();
    }

    startListening(onResult: (text: string) => void, onError?: (err: string) => void): void {
        if (!this.supported() || this.listening()) return;

        this.resultReceived = false;

        this.recognition.onstart = () => {
            console.log('STT: felvétel elindult');
        };

        this.recognition.onresult = (event: any) => {
            console.log('STT: eredmény érkezett', event);

            const results = event.results;
            if (!results || results.length === 0 || !results[0] || results[0].length === 0) {
                console.warn('STT: üres vagy hiányos eredmény érkezett, kihagyva');
                return;
            }

            const transcript = results[0][0].transcript;

            this.resultReceived = true;
            this.zone.run(() => {
                onResult(transcript);
                this.listening.set(false);
            });
        };

        this.recognition.onerror = (event: any) => {
            console.log('STT: hiba történt', event.error, event);
            this.resultReceived = true;
            this.zone.run(() => {
                this.listening.set(false);
                onError?.(event.error);
            });
        };

        this.recognition.onend = () => {
            console.log('STT: felvétel befejeződött (onend)');
            this.zone.run(() => {
                this.listening.set(false);
                if (!this.resultReceived) {
                    onError?.('no-speech');
                }
            });
        };

        this.recognition.onspeechend = () => {
            console.log('STT: beszéd vége érzékelve (onspeechend)');
        };

        this.recognition.onnomatch = () => {
            console.log('STT: nem sikerült felismerni semmit (onnomatch)');
        };

        this.listening.set(true);
        this.recognition.start();
    }

    stopListening(): void {
        if (this.listening()) {
            this.recognition.stop();
        }
    }
}
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TtsService {
    private synth = window.speechSynthesis;
    private voice: SpeechSynthesisVoice | null = null;

    public muted = signal(false);

    constructor() {
        this.loadVoice();
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoice();
        }
    }

    private loadVoice(): void {
        const voices = this.synth.getVoices();
        this.voice = voices.find(v => v.lang.startsWith('hu')) ?? voices[0] ?? null;
    }

    speak(text: string): void {
        if (!text?.trim() || this.muted()) return;  // <- ne szóljon, ha le van némítva

        this.synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'hu-HU';
        if (this.voice) {
            utterance.voice = this.voice;
        }
        utterance.rate = 1;
        utterance.pitch = 1;

        this.synth.speak(utterance);
    }

    toggleMute(): void {
        this.muted.update(m => !m);
        if (this.muted()) {
            this.synth.cancel();  // ha épp mond valamit, azonnal szakítsa félbe
        }
    }

    stop(): void {
        this.synth.cancel();
    }
}
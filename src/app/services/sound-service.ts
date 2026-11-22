import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SoundService {
  // true = effets sonores activés
  readonly enabled = signal<boolean>(this.loadPref());

  private audio: HTMLAudioElement;
  private busy = false;

  constructor() {
    this.audio = new Audio('clap%20(1).wav');
    this.audio.preload = 'auto';
    this.audio.volume = 0.35;
    this.audio.load();
  }

  private loadPref(): boolean {
    try {
      return localStorage.getItem('poppi-sfx') !== 'off';
    } catch {
      return true;
    }
  }

  toggle() {
    this.enabled.update(v => !v);
    try {
      localStorage.setItem('poppi-sfx', this.enabled() ? 'on' : 'off');
    } catch {}
    if (this.enabled()) this.clap(); // petit aperçu quand on réactive
  }

  clap() {
    if (!this.enabled() || this.busy) return;

    // évite les doubles déclenchements
    this.busy = true;
    setTimeout(() => (this.busy = false), 450);

    this.audio.currentTime = 0;
    this.audio.play().catch(err => console.warn('Clap bloqué :', err));
  }
}
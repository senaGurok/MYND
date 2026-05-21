
import { 
  GoogleGenAI,
} from "@google/genai";
import { settingsService } from "./settingsService";
import { VoiceName } from "../types";
import { authService } from "./authService";

interface AudioCacheItem {
  buffer: AudioBuffer;
  timestamp: number;
}

type AudioStateListener = (isPlaying: boolean) => void;

class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled: boolean = true;
  private volume: number = 0.5;
  private currentSource: AudioBufferSourceNode | null = null;
  private isPlaying: boolean = false;
  private listeners: AudioStateListener[] = [];
  
  // --- SYNTHESIZER NODES ---
  // Added Filter for "Depth" control
  private noiseNodes: { source: AudioBufferSourceNode, gain: GainNode, filter: BiquadFilterNode } | null = null;
  private binauralNodes: { left: OscillatorNode, right: OscillatorNode, gain: GainNode } | null = null;
  
  // Smart Cache for Neural TTS
  private cache: Map<string, AudioCacheItem> = new Map();
  private MAX_CACHE_SIZE = 30;

  constructor() {
    // Lazy initialization
  }

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass({ sampleRate: 44100 }); // Standard rate for music
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.gain.value = this.volume;
    }
    // SAFETY: Resume context if suspended (browser requirement)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(e => console.warn("AudioContext resume failed:", e));
    }
  }

  public setConfig(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.1);
    }
    if (!enabled) {
        this.stop();
        this.stopNoise();
        this.stopBinaural();
    }
  }

  // --- 1. ADVANCED NOISE GENERATOR ---
  // Added 'depth' parameter (0-1) controlling the LowPass Filter frequency
  public playNoise(type: 'brown' | 'pink' | 'white', volume: number = 0.5, depth: number = 0.8) {
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx || !this.masterGain) return;

      // Stop existing noise gently
      this.stopNoise();

      const bufferSize = 2 * this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);

      if (type === 'white') {
          for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      } else if (type === 'pink') {
          let b0, b1, b2, b3, b4, b5, b6;
          b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
          for (let i = 0; i < bufferSize; i++) {
              const white = Math.random() * 2 - 1;
              b0 = 0.99886 * b0 + white * 0.0555179;
              b1 = 0.99332 * b1 + white * 0.0750759;
              b2 = 0.96900 * b2 + white * 0.1538520;
              b3 = 0.86650 * b3 + white * 0.3104856;
              b4 = 0.55000 * b4 + white * 0.5329522;
              b5 = -0.7616 * b5 - white * 0.0168980;
              data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
              data[i] *= 0.11; 
              b6 = white * 0.115926;
          }
      } else if (type === 'brown') {
          let lastOut = 0;
          for (let i = 0; i < bufferSize; i++) {
              const white = Math.random() * 2 - 1;
              data[i] = (lastOut + (0.02 * white)) / 1.02;
              lastOut = data[i];
              data[i] *= 3.5; 
          }
      }

      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = buffer;
      noiseSource.loop = true;
      
      const noiseGain = this.ctx.createGain();
      noiseGain.gain.value = 0; // Start silent for fade-in
      
      // Filter Node for "Depth"
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      // Map depth (0-1) to Frequency (100Hz - 10000Hz)
      // Higher depth = Lower Frequency (More muffled/deep)
      // Depth 1 = 150Hz (Very deep), Depth 0 = 20000Hz (Raw)
      const minFreq = 150;
      const maxFreq = 18000;
      const targetFreq = maxFreq - (depth * (maxFreq - minFreq));
      filter.frequency.value = targetFreq;

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      
      noiseSource.start();
      
      // Fade in
      noiseGain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 2);

      this.noiseNodes = { source: noiseSource, gain: noiseGain, filter };
  }

  public stopNoise() {
      if (this.noiseNodes && this.ctx) {
          const { source, gain, filter } = this.noiseNodes;
          // Fade out
          gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
          setTimeout(() => {
              try { 
                  source.stop(); 
                  source.disconnect(); 
                  gain.disconnect(); 
                  filter.disconnect();
              } catch(e){}
          }, 1100);
          this.noiseNodes = null;
      }
  }

  public updateNoise(volume: number, depth: number) {
      if (this.noiseNodes && this.ctx) {
          // Smooth volume transition
          this.noiseNodes.gain.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.2);
          
          // Smooth filter transition
          const minFreq = 150;
          const maxFreq = 18000;
          const targetFreq = maxFreq - (depth * (maxFreq - minFreq));
          this.noiseNodes.filter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.2);
      }
  }

  // --- 2. BINAURAL BEATS GENERATOR ---
  // baseFreq: Carrier frequency (e.g., 200Hz)
  // beatFreq: Difference (e.g., 40Hz for Gamma)
  public playBinaural(baseFreq: number, beatFreq: number, volume: number = 0.3) {
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx || !this.masterGain) return;

      this.stopBinaural();

      // Left Ear
      const oscL = this.ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.value = baseFreq;
      const merger = this.ctx.createChannelMerger(2);
      
      // Right Ear
      const oscR = this.ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.value = baseFreq + beatFreq;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      // Connect Left to Left Channel (0)
      oscL.connect(merger, 0, 0);
      // Connect Right to Right Channel (1)
      oscR.connect(merger, 0, 1);

      merger.connect(gain);
      gain.connect(this.masterGain);

      oscL.start();
      oscR.start();

      // Fade In
      gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 2);

      this.binauralNodes = { left: oscL, right: oscR, gain };
  }

  public stopBinaural() {
      if (this.binauralNodes && this.ctx) {
          const { left, right, gain } = this.binauralNodes;
          gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
          setTimeout(() => {
              try { left.stop(); right.stop(); left.disconnect(); right.disconnect(); gain.disconnect(); } catch(e){}
          }, 1100);
          this.binauralNodes = null;
      }
  }

  public setBinauralVolume(val: number) {
      if (this.binauralNodes && this.ctx) {
          this.binauralNodes.gain.gain.setTargetAtTime(val, this.ctx.currentTime, 0.1);
      }
  }

  // --- IMPROVED TYPING SOUND (Mechanical Switch Simulation) ---
  public playTyping() { 
      if (!this.enabled) return;
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      
      const t = this.ctx.currentTime;
      const variation = Math.random() * 0.02; // Humanize timing

      // 1. The "Click" (High frequency transient)
      const osc = this.ctx.createOscillator();
      const clickGain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2000 + (Math.random() * 500), t);
      osc.frequency.exponentialRampToValueAtTime(500, t + 0.02);
      
      clickGain.gain.setValueAtTime(0.15 * this.volume, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);
      
      osc.connect(clickGain);
      clickGain.connect(this.masterGain);
      osc.start(t + variation);
      osc.stop(t + 0.03 + variation);

      // 2. The "Thock" (Bottoming out - Low frequency body)
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600 + (Math.random() * 200);
      filter.Q.value = 1;

      const thockOsc = this.ctx.createOscillator();
      thockOsc.type = 'triangle'; // Softer wave
      thockOsc.frequency.setValueAtTime(150, t);
      thockOsc.frequency.linearRampToValueAtTime(80, t + 0.05);

      const thockGain = this.ctx.createGain();
      thockGain.gain.setValueAtTime(0.25 * this.volume, t);
      thockGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      thockOsc.connect(filter);
      filter.connect(thockGain);
      thockGain.connect(this.masterGain);
      
      thockOsc.start(t + variation);
      thockOsc.stop(t + 0.1 + variation);
  }

  // ... (Existing TTS logic) ...
  public subscribe(listener: AudioStateListener) {
      this.listeners.push(listener);
      return () => {
          this.listeners = this.listeners.filter(l => l !== listener);
      };
  }

  private notifyListeners(playing: boolean) {
      this.isPlaying = playing;
      this.listeners.forEach(l => l(playing));
  }

  public getIsPlaying() {
      return this.isPlaying;
  }

  private cleanTextForSpeech(text: string): string {
      return text
        .replace(/```[\s\S]*?```/g, ' [Code Block] ')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\*\*(.*?)\*\*/g, '$1')
        .replace(/\*(.*?)\*/g, '$1')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
        .replace(/[#*_~`]/g, '')
        .replace(/\n\s*\n/g, '. ')
        .replace(/\s+/g, ' ')
        .trim();
  }

  public async speak(text: string, lang: 'en' | 'tr' = 'en', specificVoice?: VoiceName) {
      if (!this.enabled || !text.trim()) return;
      
      this.stop();
      this.initContext();

      const user = authService.getCurrentUser();
      const isSena = user?.username === 'Sena';
      const settings = settingsService.getSettings();
      let voice = specificVoice || settings.uiOverrides.soundSettings?.voiceName;
      
      if (!voice) voice = isSena ? 'Kore' : 'Zephyr';
      
      const spokenText = this.cleanTextForSpeech(text);
      const cacheKey = `${lang}-${voice}-${spokenText.slice(0, 100).replace(/\s+/g, '_')}`;

      if (this.cache.has(cacheKey)) {
          this.playBuffer(this.cache.get(cacheKey)!.buffer);
          return;
      }

      try {
          const apiKey = settings.globalApiKey || settingsService.getCredentials().STUDIO_MAIN;
          if (!apiKey) throw new Error("TTS Missing API Key");

          const ai = new GoogleGenAI({ apiKey });
          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash-preview-tts',
              contents: [{ parts: [{ text: spokenText }] }],
              config: {
                  responseModalities: ['AUDIO'],
                  speechConfig: {
                      voiceConfig: {
                          prebuiltVoiceConfig: { voiceName: voice }
                      }
                  }
              }
          });

          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!base64Audio) throw new Error("Model returned no audio data.");

          const audioBuffer = await this.decodePCM(base64Audio);
          this.addToCache(cacheKey, audioBuffer);
          this.playBuffer(audioBuffer);

      } catch (e) {
          console.warn("Neural TTS Failed, falling back to Browser API:", e);
          this.fallbackSpeak(spokenText, lang);
      }
  }

  public stop() {
      if (this.currentSource) {
          try { this.currentSource.stop(); } catch (e) {}
          this.currentSource = null;
      }
      window.speechSynthesis.cancel();
      this.notifyListeners(false);
  }

  private playBuffer(buffer: AudioBuffer) {
      if (!this.ctx || !this.masterGain) return;
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.masterGain);
      source.start();
      this.currentSource = source;
      this.notifyListeners(true);
      source.onended = () => {
          if (this.currentSource === source) {
              this.currentSource = null;
              this.notifyListeners(false);
          }
      };
  }

  private async decodePCM(base64: string): Promise<AudioBuffer> {
      if (!this.ctx) throw new Error("AudioContext lost");
      const binaryString = atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) float32Array[i] = int16Array[i] / 32768.0;
      const audioBuffer = this.ctx.createBuffer(1, float32Array.length, 24000); 
      audioBuffer.getChannelData(0).set(float32Array);
      return audioBuffer;
  }

  private addToCache(key: string, buffer: AudioBuffer) {
      if (this.cache.size >= this.MAX_CACHE_SIZE) {
          const firstKey = this.cache.keys().next().value;
          if (firstKey) this.cache.delete(firstKey);
      }
      this.cache.set(key, { buffer, timestamp: Date.now() });
  }

  private fallbackSpeak(text: string, lang: 'en' | 'tr') {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'tr' ? 'tr-TR' : 'en-US';
      const voices = synth.getVoices();
      const voice = lang === 'tr' 
          ? (voices.find(v => v.lang.includes('tr')) || voices.find(v => v.name.includes('Yelda')))
          : (voices.find(v => v.name.includes('Google US English')) || voices.find(v => v.name.includes('Samantha')));
      if (voice) utterance.voice = voice;
      utterance.volume = this.volume;
      utterance.rate = 1.0;
      utterance.onstart = () => this.notifyListeners(true);
      utterance.onend = () => this.notifyListeners(false);
      utterance.onerror = () => this.notifyListeners(false);
      synth.speak(utterance);
  }

  // --- UI SOUND EFFECTS ---
  public playClick() { if (this.enabled) this.playTone(600, 'sine', 0.1, 0.15); }
  public playHover() { if (this.enabled) this.playTone(150, 'triangle', 0.05, 0.05); }
  public playProcessing() { if (this.enabled) this.playTone(200, 'sine', 0.4, 0.05, 400); }
  public playSuccess() { if (this.enabled) { this.playTone(440, 'sine', 0.8, 0.05, 440, 0); this.playTone(554, 'sine', 0.8, 0.05, 554, 0.05); this.playTone(659, 'sine', 0.8, 0.05, 659, 0.10); } }
  public playError() { if (this.enabled) this.playTone(150, 'sawtooth', 0.3, 0.2, 50); }

  private playTone(freq: number, type: OscillatorType, duration: number, vol: number, endFreq?: number, delay: number = 0) {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol * this.volume, t + (duration * 0.1));
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + duration);
  }
}

export const audioService = new AudioService();

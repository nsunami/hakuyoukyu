import type { Track } from './types';

const POSITION_KEY = (slug: string) => `hakuyoukyu:at:${slug}`;
const HEARD_KEY = (slug: string) => `hakuyoukyu:heard:${slug}`;

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

export const isHeard = (slug: string): boolean => read(HEARD_KEY(slug)) !== null;
export const heardAt = (slug: string): number => Number.parseFloat(read(POSITION_KEY(slug)) ?? '') || 0;

class PlayerState {
  queue = $state<Track[]>([]);
  index = $state(-1);
  playing = $state(false);
  time = $state(0);
  duration = $state(0);

  #audio: HTMLAudioElement | null = null;
  #lastSaved = 0;

  get track(): Track | null {
    return this.index >= 0 ? (this.queue[this.index] ?? null) : null;
  }

  get activeLine(): number {
    const cues = this.track?.cues;
    if (!cues?.length) return -1;
    const time = this.time;
    for (let i = 0; i < cues.length; i += 1) {
      const [start, end] = cues[i];
      if (time >= start && time < end + 0.3) return i;
    }
    return -1;
  }

  attach(audio: HTMLAudioElement): void {
    if (this.#audio === audio) return;
    this.#audio = audio;
    this.#registerMediaSession();

    // A poem page can select its track before the bar has mounted.
    const track = this.track;
    if (track && !audio.getAttribute('src')) {
      audio.src = track.src;
      audio.load();
      this.#restorePosition(track.slug);
    }
  }

  setQueue(queue: Track[]): void {
    if (queue.length === this.queue.length && queue.every((track, i) => track.slug === this.queue[i]?.slug)) {
      return;
    }
    const current = this.track?.slug;
    this.queue = queue;
    if (current) this.index = queue.findIndex((track) => track.slug === current);
  }

  select(slug: string, autoplay = false, reset = false): void {
    const index = this.queue.findIndex((track) => track.slug === slug);
    if (index < 0) return;

    if (index === this.index && !reset) {
      if (autoplay) this.play();
      return;
    }

    this.index = index;
    this.time = 0;
    this.duration = this.queue[index].duration;
    this.#lastSaved = 0;

    const audio = this.#audio;
    if (audio) {
      const track = this.queue[index];
      audio.src = track.src;
      audio.load();
      this.#restorePosition(track.slug);
    }

    this.#updateMetadata();
    if (autoplay) this.play();
  }

  play(): void {
    if (!this.track || !this.#audio) return;
    void this.#audio.play().catch(() => {});
  }

  pause(): void {
    this.#audio?.pause();
  }

  toggle(): void {
    if (this.playing) this.pause();
    else this.play();
  }

  seek(seconds: number): void {
    if (!this.#audio) return;
    this.#audio.currentTime = seconds;
    this.time = seconds;
  }

  next(autoplay = this.playing): boolean {
    if (this.index + 1 >= this.queue.length) return false;
    this.select(this.queue[this.index + 1].slug, autoplay);
    return true;
  }

  previous(): void {
    if (this.time > 3) {
      this.seek(0);
      return;
    }
    if (this.index <= 0) return;
    this.select(this.queue[this.index - 1].slug, this.playing);
  }

  onLoaded(duration: number): void {
    if (Number.isFinite(duration) && duration > 0) this.duration = duration;
  }

  onTime(time: number): void {
    this.time = time;
    if (Math.abs(time - this.#lastSaved) > 3) {
      this.#lastSaved = time;
      this.persist();
    }
  }

  persist(): void {
    const track = this.track;
    const audio = this.#audio;
    if (!track || !audio) return;
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration < 5) return;
    if (audio.currentTime < 2 || audio.currentTime > duration - 2) {
      write(POSITION_KEY(track.slug), '');
      return;
    }
    write(POSITION_KEY(track.slug), audio.currentTime.toFixed(2));
  }

  onEnded(): void {
    const track = this.track;
    if (track) {
      write(HEARD_KEY(track.slug), '1');
      write(POSITION_KEY(track.slug), '');
    }
    if (!this.next(true)) {
      this.playing = false;
      this.time = this.duration;
    }
  }

  #restorePosition(slug: string): void {
    const audio = this.#audio;
    if (!audio) return;
    const saved = heardAt(slug);
    if (saved < 1) return;
    const apply = () => {
      if (!audio.duration) return;
      audio.currentTime = Math.min(saved, audio.duration - 2);
      this.time = audio.currentTime;
    };
    if (audio.readyState >= 1) apply();
    else audio.addEventListener('loadedmetadata', apply, { once: true });
  }

  #updateMetadata(): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const track = this.track;
    if (!track) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: '薄田泣菫',
      album: '白羊宮',
    });
  }

  #registerMediaSession(): void {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const set = (action: MediaSessionAction, handler: () => void) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {}
    };
    set('play', () => this.play());
    set('pause', () => this.pause());
    set('nexttrack', () => this.next(true));
    set('previoustrack', () => this.previous());
    set('seekbackward', () => this.seek(Math.max(0, this.time - 10)));
    set('seekforward', () => this.seek(Math.min(this.duration, this.time + 10)));
  }
}

export const player = new PlayerState();

/* Reading behaviour: writing mode, furigana, translation, text size, and the
   audio player with line-level sync. No framework, ~120 lines. */

type Writing = 'vertical' | 'horizontal';

const KEY = {
  writing: 'hakuyoukyu:writing',
  furigana: 'hakuyoukyu:furigana',
  translation: 'hakuyoukyu:translation',
  size: 'hakuyoukyu:size',
  at: (slug: string) => `hakuyoukyu:at:${slug}`,
  heard: (slug: string) => `hakuyoukyu:heard:${slug}`,
};

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const save = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch {}
};

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const verse = document.querySelector<HTMLElement>('.verse');
const poem = document.querySelector<HTMLElement>('[data-poem]');
const player = document.querySelector<HTMLElement>('[data-player]');

/* ------------------------------------------------------------- preferences */

let writing: Writing = read(KEY.writing) === 'horizontal' ? 'horizontal' : 'vertical';

const writingButton = document.querySelector<HTMLButtonElement>('[data-action="writing"]');
const furiganaButton = document.querySelector<HTMLButtonElement>('[data-action="furigana"]');
const translationButton = document.querySelector<HTMLButtonElement>('[data-action="translation"]');
const sizeButton = document.querySelector<HTMLButtonElement>('[data-action="size"]');
const translationBlock = document.querySelector<HTMLElement>('[data-translation-block]');

const SIZE_LABEL = { s: '文字小', m: '文字中', l: '文字大' } as const;
const SIZE_SCALE = { s: 0.92, m: 1, l: 1.14 } as const;
type Size = keyof typeof SIZE_LABEL;

let size: Size = (read(KEY.size) as Size) ?? 'm';
if (!(size in SIZE_LABEL)) size = 'm';

function setWriting(next: Writing, remember = true): void {
  writing = next;
  if (verse) verse.dataset.writing = next;
  if (writingButton) {
    writingButton.textContent = next === 'vertical' ? '縦書き' : '横書き';
    writingButton.setAttribute('aria-pressed', String(next === 'vertical'));
  }
  if (remember) save(KEY.writing, next);
  if (remember) requestAnimationFrame(scrollToStart);
}

function setFurigana(on: boolean): void {
  if (verse) verse.dataset.furigana = on ? 'on' : 'off';
  furiganaButton?.setAttribute('aria-pressed', String(on));
  save(KEY.furigana, on ? 'on' : 'off');
}

function setTranslation(on: boolean): void {
  if (translationBlock) translationBlock.hidden = !on;
  translationButton?.setAttribute('aria-pressed', String(on));
  save(KEY.translation, on ? 'on' : 'off');
}

function setSize(next: Size): void {
  size = next;
  if (verse) verse.style.setProperty('--verse-scale', String(SIZE_SCALE[next]));
  if (sizeButton) {
    sizeButton.textContent = SIZE_LABEL[next];
    sizeButton.setAttribute('aria-pressed', String(next !== 'm'));
  }
  save(KEY.size, next);
}

function scrollToStart(): void {
  if (!verse) return;
  const first = verse.querySelector<HTMLElement>('.line');
  if (!first) return;
  if (writing === 'horizontal') {
    verse.scrollTo({ top: 0 });
    return;
  }
  const view = verse.getBoundingClientRect();
  const rect = first.getBoundingClientRect();
  const overflow = verse.scrollWidth - verse.clientWidth;
  if (overflow <= 0) return;
  // The first column belongs against the right edge. Nudge by whatever the
  // difference is; `scrollBy` keeps working under either scrollLeft convention.
  const delta = rect.right - view.right;
  if (Math.abs(delta) > 1) verse.scrollBy({ left: delta });
}

setWriting(writing, false);
setFurigana(read(KEY.furigana) !== 'off');
setSize(size);
setTranslation(translationBlock ? read(KEY.translation) === 'on' : false);

writingButton?.addEventListener('click', () => setWriting(writing === 'vertical' ? 'horizontal' : 'vertical'));
furiganaButton?.addEventListener('click', () => setFurigana(verse?.dataset.furigana === 'off'));
translationButton?.addEventListener('click', () => setTranslation(translationBlock?.hidden ?? false));
sizeButton?.addEventListener('click', () => {
  const order: Size[] = ['m', 'l', 's'];
  setSize(order[(order.indexOf(size) + 1) % order.length]);
});

/* Vertical text scrolls sideways. Translate a vertical wheel into horizontal
   movement so a trackpad or mouse wheel reads the poem instead of pushing the
   page. */
const wheelDirection = new WeakMap<HTMLElement, number>();

verse?.addEventListener(
  'wheel',
  (event) => {
    if (verse.dataset.writing !== 'vertical') return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    if (verse.scrollWidth <= verse.clientWidth) return;

    const before = verse.scrollLeft;
    let direction = wheelDirection.get(verse) ?? -1;
    verse.scrollBy({ left: direction * event.deltaY });
    if (verse.scrollLeft === before) {
      direction *= -1;
      wheelDirection.set(verse, direction);
      verse.scrollBy({ left: direction * event.deltaY });
    }
    if (verse.scrollLeft !== before) event.preventDefault();
  },
  { passive: false },
);

/* ------------------------------------------------------------------- player */

const cues: [number, number][] = JSON.parse(poem?.dataset.cues ?? '[]');
const lines = [...document.querySelectorAll<HTMLElement>('.verse .line')];
const audio = player?.querySelector<HTMLAudioElement>('audio[data-audio]');
const seek = player?.querySelector<HTMLInputElement>('.player__seek');
const fill = player?.querySelector<HTMLElement>('.player__fill');
const timeEl = player?.querySelector<HTMLElement>('[data-time]');
const playButton = player?.querySelector<HTMLButtonElement>('[data-play]');
const prevLink = player?.querySelector<HTMLAnchorElement>('.player__nav a:first-child');
const nextLink = player?.querySelector<HTMLAnchorElement>('.player__nav a:last-child');

let activeLine = -1;

function paint(): void {
  if (!audio) return;
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const ratio = duration ? audio.currentTime / duration : 0;
  if (fill) fill.style.setProperty('--p', `${ratio * 100}%`);
  if (seek && duration) seek.max = String(duration);
  if (timeEl) timeEl.textContent = `${formatTime(audio.currentTime)} / ${formatTime(duration)}`;
}

function syncLines(time: number): void {
  if (!cues.length || !lines.length) return;
  let index = -1;
  for (let i = 0; i < cues.length; i += 1) {
    const [start, end] = cues[i];
    if (time >= start && time < end + 0.3) {
      index = i;
      break;
    }
  }
  if (index === activeLine) return;
  activeLine = index;

  for (const line of lines) line.removeAttribute('data-active');
  const line = lines[index];
  if (!line || !verse) return;
  line.setAttribute('data-active', '');

  const view = verse.getBoundingClientRect();
  const rect = line.getBoundingClientRect();
  const margin = 32;
  const outOfView =
    writing === 'vertical'
      ? rect.right < view.left + margin || rect.left > view.right - margin
      : rect.top < view.top + margin || rect.bottom > view.bottom - margin;
  if (outOfView) line.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
}

if (audio && player) {
  const slug = player.dataset.slug ?? '';
  const name = player.dataset.title ?? '';
  let lastSaved = 0;

  const storePosition = (): void => {
    const duration = audio.duration;
    if (!Number.isFinite(duration) || duration < 5) return;
    if (audio.currentTime < 3 || audio.currentTime > duration - 3) {
      save(KEY.at(slug), '');
      return;
    }
    save(KEY.at(slug), audio.currentTime.toFixed(2));
  };

  const setPlaying = (playing: boolean): void => {
    playButton?.setAttribute('aria-pressed', String(playing));
    playButton?.setAttribute('aria-label', playing ? '一時停止' : '再生');
    if (playing && verse) verse.dataset.synced = '';
  };

  audio.addEventListener('loadedmetadata', () => {
    const stored = Number.parseFloat(read(KEY.at(slug)) ?? '');
    if (Number.isFinite(stored) && stored > 0 && stored < audio.duration - 2) {
      audio.currentTime = stored;
    }
    paint();
  });

  audio.addEventListener('timeupdate', () => {
    paint();
    syncLines(audio.currentTime);
    if (Math.abs(audio.currentTime - lastSaved) > 3) {
      lastSaved = audio.currentTime;
      storePosition();
    }
  });

  audio.addEventListener('play', () => setPlaying(true));
  audio.addEventListener('pause', () => {
    setPlaying(false);
    storePosition();
  });
  audio.addEventListener('ended', () => {
    setPlaying(false);
    save(KEY.at(slug), '');
    save(KEY.heard(slug), '1');
    if (verse) delete verse.dataset.synced;
    activeLine = -1;
    for (const line of lines) line.removeAttribute('data-active');
  });
  audio.addEventListener('error', () => {
    if (timeEl) timeEl.textContent = '音声を読み込めませんでした';
  });

  playButton?.addEventListener('click', () => {
    if (audio.paused) void audio.play();
    else audio.pause();
  });

  seek?.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    paint();
    syncLines(audio.currentTime);
  });

  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: name,
      artist: '薄田泣菫',
      album: '白羊宮',
    });
    const handlers: [MediaSessionAction, () => void][] = [
      ['play', () => void audio.play()],
      ['pause', () => audio.pause()],
      ['seekbackward', () => (audio.currentTime = Math.max(0, audio.currentTime - 10))],
      ['seekforward', () => (audio.currentTime = Math.min(audio.duration, audio.currentTime + 10))],
    ];
    if (prevLink) handlers.push(['previoustrack', () => (location.href = prevLink.href)]);
    if (nextLink) handlers.push(['nexttrack', () => (location.href = nextLink.href)]);
    for (const [action, handler] of handlers) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {}
    }
  }
}

/* Keyboard: space plays, arrows turn the page. */
document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(target.tagName)) return;

  if (event.code === 'Space' && audio) {
    event.preventDefault();
    if (audio.paused) void audio.play();
    else audio.pause();
    return;
  }
  if (event.key === 'ArrowLeft' && prevLink) location.href = prevLink.href;
  if (event.key === 'ArrowRight' && nextLink) location.href = nextLink.href;
});

window.addEventListener('load', scrollToStart, { once: true });

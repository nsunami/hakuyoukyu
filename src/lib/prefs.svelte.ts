export type Writing = 'vertical' | 'horizontal';
export type Theme = 'paper' | 'night';
export type Size = 's' | 'm' | 'l';

const KEY = (name: string) => `hakuyoukyu:${name}`;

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

export const SIZE_SCALE: Record<Size, number> = { s: 0.92, m: 1, l: 1.14 };
export const SIZE_LABEL: Record<Size, string> = { s: '文字小', m: '文字中', l: '文字大' };

class PrefsState {
  writing = $state<Writing>('vertical');
  furigana = $state(true);
  theme = $state<Theme>('paper');
  translation = $state(false);
  size = $state<Size>('m');

  /** Called once on mount; app.html already put the stored values on <html>. */
  init(): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement.dataset;
    this.writing = root.writing === 'horizontal' ? 'horizontal' : 'vertical';
    this.furigana = root.furigana !== 'off';
    this.theme = root.theme === 'night' ? 'night' : 'paper';
    this.translation = read('translation') === 'on';
    this.size = (read('size') as Size) ?? 'm';
    if (!(this.size in SIZE_SCALE)) this.size = 'm';
  }

  setWriting(value: Writing): void {
    this.writing = value;
    document.documentElement.dataset.writing = value;
    write('writing', value);
  }

  toggleWriting(): void {
    this.setWriting(this.writing === 'vertical' ? 'horizontal' : 'vertical');
  }

  setFurigana(value: boolean): void {
    this.furigana = value;
    document.documentElement.dataset.furigana = value ? 'on' : 'off';
    write('furigana', value ? 'on' : 'off');
  }

  toggleFurigana(): void {
    this.setFurigana(!this.furigana);
  }

  setTranslation(value: boolean): void {
    this.translation = value;
    write('translation', value ? 'on' : 'off');
  }

  setSize(value: Size): void {
    this.size = value;
    write('size', value);
  }

  cycleSize(): void {
    const order: Size[] = ['m', 'l', 's'];
    this.setSize(order[(order.indexOf(this.size) + 1) % order.length]);
  }

  setTheme(value: Theme): void {
    this.theme = value;
    document.documentElement.dataset.theme = value;
    write('theme', value);
  }

  toggleTheme(): void {
    this.setTheme(this.theme === 'night' ? 'paper' : 'night');
  }
}

export const prefs = new PrefsState();

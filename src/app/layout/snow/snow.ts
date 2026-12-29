import {
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { SnowStore } from '@core/snow/snow-store';
import { ThemeStore } from '@core/theme/theme-store';

/** A few flakes are pieces of a template. */
const TOKENS = ['{{ }}', '()', '@if', '=>'];
const COLUMN = 6; // px: the snow on the ground is stored as one height per column
const MAX_SNOW = 7; // px: low enough that the last line of text stays readable

interface Flake {
  x: number;
  y: number;
  /** 0 is far away (small, slow, faint), 1 is close. */
  depth: number;
  sway: number;
  token: string | null;
}

/**
 * Snow on one transparent canvas over the page. It never catches clicks, and the loop stops (and
 * the canvas is hidden) when the last flake is gone.
 */
@Component({
  selector: 'app-snow',
  styles: `
    canvas {
      position: fixed;
      inset: 0;
      z-index: 60;
      width: 100%;
      height: 100%;
      pointer-events: none;

      &[hidden] {
        display: none;
      }
    }
  `,
  template: `<canvas #canvas aria-hidden="true" [hidden]="!active()"></canvas>`,
})
export class Snow {
  private readonly store = inject(SnowStore);
  private readonly theme = inject(ThemeStore);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  protected readonly active = signal(false);

  private width = 0;
  private height = 0;
  private wind = 0;
  private flakes: Flake[] = [];
  private ground: number[] = [];
  private frame = 0;
  private last = 0;

  constructor() {
    effect(() => {
      if (this.store.snowing()) this.start();
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  // LOOP: runs only while there is snow. The listeners are plain ones: a template listener would
  // refresh the app on every move of the mouse, and the change detection lessons count refreshes
  private start(): void {
    if (!this.frame) {
      this.active.set(true);
      this.resize();
      window.addEventListener('resize', this.resize);
      window.addEventListener('pointermove', this.blow);
      this.last = performance.now();
      this.frame = requestAnimationFrame((now) => this.step(now));
    }
    const count = Math.min(110, Math.round((this.width * this.height) / 11_000));
    while (this.flakes.length < count) {
      this.flakes.push(this.newFlake(-Math.random() * this.height));
    }
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('pointermove', this.blow);
  }

  private step(now: number): void {
    const seconds = Math.min(0.05, (now - this.last) / 1000); // no jump after a hidden tab
    this.last = now;
    this.move(seconds, this.store.snowing());
    this.draw();

    if (this.flakes.length || this.ground.some((height) => height > 0)) {
      this.frame = requestAnimationFrame((next) => this.step(next));
    } else {
      this.stop();
      this.active.set(false);
    }
  }

  private readonly resize = (): void => {
    const canvas = this.canvas().nativeElement;
    const scale = Math.min(2, devicePixelRatio);
    this.width = innerWidth;
    this.height = innerHeight;
    canvas.width = this.width * scale;
    canvas.height = this.height * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';

    const columns = Math.ceil(this.width / COLUMN) + 1;
    this.ground = Array.from({ length: columns }, (_, i) => this.ground[i] ?? 0);
  };

  /** Moving the mouse sideways is a bit of wind. */
  private readonly blow = (event: PointerEvent): void => {
    this.wind = Math.min(90, Math.max(-90, this.wind + event.movementX * 0.6));
  };

  // FLAKES
  private newFlake(y: number): Flake {
    return {
      x: Math.random() * this.width,
      y,
      depth: Math.random(),
      sway: Math.random() * Math.PI * 2,
      token: Math.random() < 0.08 ? TOKENS[Math.floor(Math.random() * TOKENS.length)] : null,
    };
  }

  private move(seconds: number, snowing: boolean): void {
    this.wind *= 0.96;
    const hurry = snowing ? 1 : 8; // turned off: the last flakes leave quickly

    this.flakes = this.flakes.flatMap((flake) => {
      if (!snowing && flake.y < 0) return []; // not on the screen yet
      flake.sway += seconds;
      flake.x += (Math.sin(flake.sway) * 14 + this.wind) * (0.4 + flake.depth) * seconds;
      flake.x = (flake.x + this.width) % this.width;
      flake.y += (22 + flake.depth * 42) * hurry * seconds;

      const column = Math.floor(flake.x / COLUMN);
      if (flake.y < this.height - (this.ground[column] ?? 0)) return [flake];
      if (!snowing) return [];
      this.land(column, 1 + flake.depth * 2);
      return [this.newFlake(-10)];
    });

    if (!snowing) this.ground = this.ground.map((h) => Math.max(0, h - 12 * seconds)); // melts
  }

  /** A flake lands on its column, and a bit on both neighbours, so the ground stays soft. */
  private land(column: number, size: number): void {
    for (const [i, part] of [
      [column - 1, 0.6],
      [column, 1],
      [column + 1, 0.6],
    ] as const) {
      const height = this.ground[i];
      if (height !== undefined) this.ground[i] = Math.min(MAX_SNOW, height + size * part);
    }
  }

  private draw(): void {
    const ctx = this.canvas().nativeElement.getContext('2d')!;
    ctx.clearRect(0, 0, this.width, this.height);
    // White snow can't be seen on a white page
    ctx.fillStyle = this.theme.resolved() === 'light' ? '#7f9cc0' : '#ffffff';

    for (const { x, y, depth, token } of this.flakes) {
      // Pieces of code are fainter, so they never get in the way of a word
      ctx.globalAlpha = token ? 0.15 + depth * 0.2 : 0.25 + depth * 0.55;
      if (token) {
        ctx.font = `${10 + depth * 5}px 'Geist Mono Variable', monospace`;
        ctx.fillText(token, x, y);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, 0.9 + depth * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // THE SNOW ON THE GROUND
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    this.ground.forEach((h, i) => ctx.lineTo(i * COLUMN, this.height - h));
    ctx.lineTo(this.width, this.height);
    ctx.fill();
  }
}

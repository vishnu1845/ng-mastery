import { afterNextRender, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Recordings } from '@core/interview/recordings';

/** Long enough for any answer; stops a forgotten recording. */
const MAX_SECONDS = 120;

/** "0:07", "1:30". */
const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * Record yourself answering, then listen back. The audio stays in this browser (IndexedDB).
 * Shows nothing on the server or where the browser can't record.
 */
@Component({
  selector: 'app-answer-recorder',
  template: `
    @if (state() !== 'off') {
      <div class="recorder">
        @if (state() === 'recording') {
          <button type="button" class="btn-ghost rec is-live" (click)="stop()">
            <span class="dot" aria-hidden="true"></span>
            Stop recording · {{ clock(elapsed()) }}
          </button>
        } @else {
          <button type="button" class="btn-ghost rec" (click)="start()">
            {{ url() ? 'Record again' : 'Record your answer' }}
          </button>
        }
        @if (url(); as src) {
          <audio
            controls
            preload="metadata"
            [src]="src"
            [attr.aria-label]="'Your answer, ' + clock(seconds())"
          ></audio>
          <button type="button" class="btn-ghost" (click)="remove()">Delete</button>
        }
      </div>
      @if (error(); as message) {
        <p class="muted rec-note">{{ message }}</p>
      }
    }
  `,
  styles: `
    .recorder {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-1);
    }

    audio {
      width: 100%;
      max-width: 20rem;
      height: 2.25rem;
    }

    /* A light outline, so the record button reads as a button */
    .btn-ghost {
      border-color: var(--border);
    }

    .is-live {
      border-color: var(--danger);
      color: var(--danger);
    }

    .dot {
      width: 0.5rem;
      height: 0.5rem;
      margin-right: var(--space-1);
      border-radius: 50%;
      background: var(--danger);
      animation: pulse 1s ease-in-out infinite;
    }

    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .dot {
        animation: none;
      }
    }

    .rec-note {
      margin: var(--space-1) 0 0;
      font-size: var(--fs-sm);
    }
  `,
})
export class AnswerRecorder {
  /** The answer's "topic/lesson" key, the recording is saved under it. */
  readonly key = input.required<string>();

  private readonly recordings = inject(Recordings);
  protected readonly clock = clock;
  protected readonly state = signal<'off' | 'ready' | 'recording'>('off');
  protected readonly url = signal<string | null>(null);
  protected readonly seconds = signal(0);
  protected readonly elapsed = signal(0);
  protected readonly error = signal('');

  private recorder: MediaRecorder | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    afterNextRender(async () => {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return;
      this.state.set('ready');
      const saved = await this.recordings.get(this.key()).catch(() => undefined);
      if (saved) this.show(saved.audio, saved.seconds);
    });
    inject(DestroyRef).onDestroy(() => {
      this.stop();
      this.show(null, 0);
    });
  }

  // RECORD: ask for the mic, collect the audio, save it when stopped
  protected async start(): Promise<void> {
    this.error.set('');
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.error.set('Allow the microphone in your browser to record your answer.');
      return;
    }
    const recorder = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const started = Date.now();
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.onstop = async () => {
      stream.getTracks().forEach((track) => track.stop());
      const audio = new Blob(chunks, { type: recorder.mimeType });
      const seconds = Math.max(1, Math.round((Date.now() - started) / 1000));
      this.show(audio, seconds);
      await this.recordings
        .save(this.key(), { audio, seconds, savedAt: Date.now() })
        .catch(() => this.error.set('Could not save it in this browser (private window?).'));
    };
    recorder.start();
    this.recorder = recorder;
    this.elapsed.set(0);
    this.state.set('recording');
    this.timer = setInterval(() => {
      this.elapsed.set(Math.round((Date.now() - started) / 1000));
      if (this.elapsed() >= MAX_SECONDS) this.stop();
    }, 250);
  }

  protected stop(): void {
    clearInterval(this.timer);
    if (this.recorder?.state === 'recording') this.recorder.stop();
    this.recorder = undefined;
    if (this.state() === 'recording') this.state.set('ready');
  }

  protected async remove(): Promise<void> {
    this.show(null, 0);
    await this.recordings.remove(this.key()).catch(() => undefined);
  }

  /** Swaps the playable audio, freeing the old blob URL. */
  private show(audio: Blob | null, seconds: number): void {
    const old = this.url();
    if (old) URL.revokeObjectURL(old);
    this.url.set(audio ? URL.createObjectURL(audio) : null);
    this.seconds.set(seconds);
  }
}

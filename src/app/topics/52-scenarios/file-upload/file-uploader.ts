import { HttpClient, HttpEventType } from '@angular/common/http';
import { Component, inject, input, signal } from '@angular/core';
import { finalize, Subscription } from 'rxjs';
import { errorText } from '../_shared/scenario-api';

const ALLOWED = ['image/png', 'image/jpeg', 'application/pdf'];
const MAX_BYTES = 1024 * 1024; // 1 MB

/** The file's problem, or null when it may be uploaded. Checked before any request. */
export function checkFile(file: File): string | null {
  if (!ALLOWED.includes(file.type)) return `${file.name}: only PNG, JPEG or PDF files`;
  if (file.size > MAX_BYTES) {
    return `${file.name}: ${(file.size / MAX_BYTES).toFixed(1)} MB, the limit is 1 MB`;
  }
  return null;
}

/** Pick a file, check it, upload it as FormData with a progress bar, cancel if needed. */
@Component({
  selector: 'app-file-uploader',
  template: `
    <input
      type="file"
      accept=".png,.jpg,.jpeg,.pdf"
      aria-label="Choose a file"
      (change)="pick($event)"
    />
    @if (error()) {
      <p class="text-danger error" role="alert">{{ error() }}</p>
    }
    @if (file(); as chosen) {
      <p class="line chosen">{{ chosen.name }} · {{ (chosen.size / 1024).toFixed(0) }} KB</p>
      <div class="row">
        <button type="button" class="btn-primary" [disabled]="uploading()" (click)="upload()">
          Upload
        </button>
        @if (uploading()) {
          <button type="button" class="btn-ghost" (click)="cancel()">Cancel</button>
        }
      </div>
    }
    @if (uploading() || percent() > 0) {
      <p class="row progress">
        <progress max="100" [value]="percent()" aria-label="Upload progress"></progress>
        <span class="mono">{{ percent() }}%</span>
      </p>
    }
    @if (result()) {
      <p class="text-success result" role="status">{{ result() }}</p>
    }
  `,
  styles: `
    /* the browser's file input has a fixed width that doesn't fit a small phone */
    input[type='file'] {
      max-width: 100%;
    }
    progress {
      flex: 1;
      min-width: 8rem;
    }
  `,
})
export class FileUploader {
  private readonly http = inject(HttpClient);
  /** Where to send the file (the demo slows it down so the progress is visible). */
  readonly url = input('api/upload?delay=1500');

  readonly file = signal<File | null>(null);
  readonly error = signal('');
  readonly percent = signal(0);
  readonly uploading = signal(false);
  readonly result = signal('');
  private running?: Subscription;

  pick(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.choose(input.files?.[0] ?? null);
    input.value = ''; // so choosing the same file again fires (change) again
  }

  choose(file: File | null): void {
    const problem = file ? checkFile(file) : null;
    this.error.set(problem ?? '');
    this.file.set(problem ? null : file);
    this.percent.set(0);
    this.result.set('');
  }

  /** Resolves when the upload ends: done, failed or cancelled. */
  upload(): Promise<void> {
    const file = this.file();
    if (!file || this.uploading()) return Promise.resolve();
    const body = new FormData();
    body.append('file', file, file.name);
    this.uploading.set(true);
    this.error.set('');
    return new Promise((resolve) => {
      this.running = this.http
        .post<{ size: number }>(this.url(), body, { reportUploadProgress: true, observe: 'events' })
        .pipe(
          finalize(() => {
            this.uploading.set(false);
            resolve();
          }),
        )
        .subscribe({
          next: (event) => {
            if (event.type === HttpEventType.UploadProgress && event.total) {
              this.percent.set(Math.round((100 * event.loaded) / event.total));
            }
            if (event.type === HttpEventType.Response) {
              this.result.set(`Uploaded ${event.body?.size} bytes (status ${event.status})`);
            }
          },
          error: (error: unknown) => this.error.set(errorText(error)),
        });
    });
  }

  /** Unsubscribing cancels the request. */
  cancel(): void {
    this.running?.unsubscribe();
  }
}

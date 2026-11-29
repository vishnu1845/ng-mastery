import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GithubApi, ProfileResult } from './github-api';

/** Look up a GitHub user with the real GitHub API. */
@Component({
  imports: [FormsModule],
  selector: 'app-real-api-demo',
  styleUrl: './real-api-demo.scss',
  templateUrl: './real-api-demo.html',
})
export default class RealApiDemo {
  private readonly github = inject(GithubApi);
  protected login = 'angular';
  protected readonly loading = signal(false);
  protected readonly result = signal<ProfileResult | null>(null);
  protected readonly error = signal<string | null>(null);

  protected search(): void {
    const login = this.login.trim();
    if (!login) return;
    this.loading.set(true);
    this.error.set(null);
    this.github.user(login).subscribe({
      next: (result) => {
        this.result.set(result);
        this.loading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.result.set(null);
        this.error.set(messageFor(error, login));
        this.loading.set(false);
      },
    });
  }
}

function messageFor(error: HttpErrorResponse, login: string): string {
  if (error.status === 404) return `No GitHub user called "${login}".`;
  if (error.status === 403 || error.status === 429) {
    return 'GitHub rate limit reached: 60 requests an hour without a token. Try again later.';
  }
  if (error.status === 0) return 'Cannot reach GitHub. Check your connection.';
  return `GitHub answered ${error.status}.`;
}

import { HttpClient } from '@angular/common/http';
import { afterNextRender, Component, inject, signal } from '@angular/core';
import { Post, Product, Todo, User } from '@core/mock-api/mock-data';
import { catchError, firstValueFrom, forkJoin, map, Observable, of } from 'rxjs';
import { errorText, START_ON_RENDER } from '../_shared/scenario-api';

/** One widget's data, or why it failed. */
export interface Tile<T> {
  data: T | null;
  error: string;
}

export interface DashboardData {
  users: Tile<User[]>;
  products: Tile<Product[]>;
  posts: Tile<Post[]>;
  todos: Tile<Todo[]>;
}

/** A failed call becomes a failed tile instead of failing the whole forkJoin. */
export function tile<T>(request: Observable<T>): Observable<Tile<T>> {
  return request.pipe(
    map((data) => ({ data, error: '' })),
    catchError((error: unknown) => of({ data: null, error: errorText(error) })),
  );
}

/** Four API calls at the same time; the page shows when all four have answered. */
@Component({
  selector: 'app-dashboard',
  template: `
    <div class="row">
      <button type="button" class="btn-ghost" [disabled]="loading()" (click)="load()">
        Reload
      </button>
      <label class="row">
        <input type="checkbox" [checked]="breakPosts()" (change)="breakPosts.set(!breakPosts())" />
        Make the posts call fail
      </label>
    </div>
    @if (loading()) {
      <p class="muted">Loading 4 calls in parallel…</p>
    }
    @if (data(); as tiles) {
      <div class="tiles">
        <div class="tile">
          <strong>{{ tiles.users.data?.length ?? '–' }}</strong
          ><span>users</span>
        </div>
        <div class="tile">
          <strong>{{ tiles.products.data?.length ?? '–' }}</strong
          ><span>products</span>
        </div>
        <div class="tile" [class.failed]="tiles.posts.error">
          <strong>{{ tiles.posts.data?.length ?? '–' }}</strong>
          <span>{{ tiles.posts.error || 'posts' }}</span>
        </div>
        <div class="tile">
          <strong>{{ openTodos(tiles) }}</strong
          ><span>open todos</span>
        </div>
      </div>
      <p class="muted took">All four answered in {{ took() }} ms</p>
    }
  `,
  styles: `
    .tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
      gap: var(--space-3);
      margin-top: var(--space-3);
    }
    .tile {
      display: grid;
      gap: 2px;
      padding: var(--space-3);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow-wrap: anywhere;
    }
    .tile strong {
      font-family: var(--font-mono);
      font-size: var(--fs-lg);
    }
    .tile span {
      color: var(--text-muted);
      font-size: var(--fs-xs);
    }
    .failed {
      border-color: var(--danger);
    }
  `,
})
export class Dashboard {
  private readonly http = inject(HttpClient);
  readonly data = signal<DashboardData | null>(null);
  readonly loading = signal(false);
  readonly took = signal(0);
  readonly breakPosts = signal(false);

  constructor() {
    if (inject(START_ON_RENDER)) afterNextRender(() => this.load());
  }

  async load(): Promise<void> {
    this.loading.set(true);
    const started = performance.now();
    this.data.set(
      await firstValueFrom(
        forkJoin({
          users: tile(this.http.get<User[]>('api/users')),
          products: tile(this.http.get<Product[]>('api/products')),
          posts: tile(
            this.http.get<Post[]>(this.breakPosts() ? 'api/posts?fail=500' : 'api/posts'),
          ),
          todos: tile(this.http.get<Todo[]>('api/todos')),
        }),
      ),
    );
    this.took.set(Math.round(performance.now() - started));
    this.loading.set(false);
  }

  protected openTodos(tiles: DashboardData): string {
    return tiles.todos.data ? String(tiles.todos.data.filter((todo) => !todo.done).length) : '–';
  }
}

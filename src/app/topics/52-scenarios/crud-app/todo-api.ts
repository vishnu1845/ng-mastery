import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

export interface Todo {
  id: number;
  title: string;
  done: boolean;
}

/** Every call the todo screen makes to the server, in one place. */
@Service()
export class TodoApi {
  private readonly http = inject(HttpClient);
  private readonly url = 'api/todos';

  list() {
    return this.http.get<Todo[]>(this.url);
  }

  create(title: string) {
    return this.http.post<Todo>(this.url, { title, done: false });
  }

  /** PATCH sends only the fields that changed. */
  update(id: number, changes: Partial<Omit<Todo, 'id'>>) {
    return this.http.patch<Todo>(`${this.url}/${id}`, changes);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { Post, User } from '@core/mock-api/mock-data';

/** A list, a details card and the person's posts: three resources, the last one chained. */
@Component({
  selector: 'app-details-page-demo',
  styleUrl: './details-page-demo.scss',
  templateUrl: './details-page-demo.html',
})
export default class DetailsPageDemo {
  // THE LIST: loads once
  protected readonly users = httpResource<User[]>(() => 'api/users', { defaultValue: [] });

  // THE SELECTION: in a real app, a route param (topic 29)
  protected readonly selectedId = signal<number | undefined>(undefined);

  // THE DETAILS: reload when the selection changes
  protected readonly user = httpResource<User>(() => {
    const id = this.selectedId();
    return id === undefined ? undefined : `api/users/${id}?delay=500`;
  });

  // THE POSTS: chained to the user; waits for it, and fails with it
  protected readonly posts = httpResource<Post[]>(
    ({ chain }) => {
      const user = chain(this.user); // idle, loading or error? this resource is too
      return user && `api/posts?userId=${user.id}&delay=500`;
    },
    { defaultValue: [] },
  );
}

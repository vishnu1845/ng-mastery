import { Component, signal } from '@angular/core';
import { render, ReproPair } from './repro';

const fetchTags = () => [
  { id: 1, name: 'angular' },
  { id: 2, name: 'angular' },
];

// BROKEN: two tags share the key 'angular'
@Component({
  selector: 'app-tags',
  template: '@for (tag of tags(); track tag.name) { <span>{{ tag.name }}</span> }',
})
class Tags {
  readonly tags = signal(fetchTags());
}

// FIXED: ids are unique
@Component({
  selector: 'app-tags-fixed',
  template: '@for (tag of tags(); track tag.id) { <span>{{ tag.name }}</span> }',
})
class TagsFixed {
  readonly tags = signal(fetchTags());
}

// Keys are compared when the list updates, so render, then refetch
export default [
  {
    broken: (env) =>
      render(Tags, env, (ref) => {
        ref.instance.tags.set(fetchTags());
        ref.changeDetectorRef.detectChanges();
      }),
    fixed: (env) =>
      render(TagsFixed, env, (ref) => {
        ref.instance.tags.set(fetchTags());
        ref.changeDetectorRef.detectChanges();
      }),
  },
] satisfies ReproPair[];

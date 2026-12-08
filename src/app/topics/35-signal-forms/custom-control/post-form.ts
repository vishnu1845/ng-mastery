import { JsonPipe } from '@angular/common';
import { Component, signal, viewChild } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { TagsInput } from './tags-input';

// THE TAGS CONTROL IN A FORM: rules on the array, state flows into the control
@Component({
  selector: 'app-post-form',
  imports: [FormField, FormRoot, TagsInput, JsonPipe],
  styleUrl: '../../32-template-driven-forms/_shared/form-parts.scss',
  template: `
    <form [formRoot]="post" class="form">
      <div class="field">
        <label for="pf-title">Title</label>
        <input id="pf-title" [formField]="post.title" />
      </div>
      <div class="field">
        <span>Tags (1 to 3)</span>
        <app-tags-input [formField]="post.tags" label="Tags" />
      </div>
      <label class="toggle">
        <input type="checkbox" [checked]="locked()" (change)="locked.set(!locked())" /> Lock the
        tags
      </label>
    </form>
    <pre class="live mono">model(): {{ model() | json }}  valid: {{ post().valid() }}</pre>
  `,
})
export class PostForm {
  readonly tagsControl = viewChild.required(TagsInput);
  readonly locked = signal(false);
  readonly model = signal({ title: 'Rasengan basics', tags: ['angular'] });

  readonly post = form(this.model, (path) => {
    required(path.title);
    required(path.tags); // sets the control's required input…
    minLength(path.tags, 1, { message: 'Add at least one tag.' }); // …but only this catches []
    maxLength(path.tags, 3, { message: 'Use at most three tags.' });
    minLength(path.title, 3);
    disabled(path.tags, () => this.locked());
  });
}

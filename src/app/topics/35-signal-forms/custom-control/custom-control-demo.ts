import { Component, EnvironmentInjector, inject } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { measure, Mounted } from '../../32-template-driven-forms/_shared/mount';
import { PostForm } from './post-form';
import { TagsInput } from './tags-input';

/** What [formField] hands to the control's inputs. */
function inputs(box: Mounted<PostForm>): string {
  const tags: TagsInput = box.instance.tagsControl();
  return `value ${JSON.stringify(tags.value())} · errors ${JSON.stringify(tags.errors().map((e) => e.kind))} · required ${tags.required()} · disabled ${tags.disabled()} · touched ${tags.touched()}`;
}

/** Type a tag and press Enter. */
function addTag(box: Mounted<PostForm>, tag: string): void {
  const entry = box.host.querySelector<HTMLInputElement>('.entry')!;
  entry.value = tag;
  entry.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
}

/** A FormValueControl with [formField], measured. */
@Component({
  imports: [CaseList, PostForm],
  selector: 'app-custom-control-demo',
  styleUrl: '../../32-template-driven-forms/_shared/forms-lesson.scss',
  templateUrl: './custom-control-demo.html',
})
export default class CustomControlDemo {
  private readonly env = inject(EnvironmentInjector);

  protected readonly cases: Case[] = [
    {
      code: 'On load: the inputs [formField] set on <app-tags-input>',
      run: () =>
        measure(PostForm, this.env, async (box) => {
          await box.settle();
          return inputs(box);
        }),
    },
    {
      code: "Type 'signals', Enter: the model",
      run: () =>
        measure(PostForm, this.env, async (box) => {
          addTag(box, 'signals');
          await box.settle();
          return `model tags ${JSON.stringify(box.instance.model().tags)} · field dirty ${box.instance.post.tags().dirty()}`;
        }),
    },
    {
      code: 'Remove the only tag, then leave the control',
      run: () =>
        measure(PostForm, this.env, async (box) => {
          box.host.querySelector<HTMLButtonElement>('.remove')!.click();
          box.host.querySelector('.entry')!.dispatchEvent(new Event('blur'));
          await box.settle();
          return `${inputs(box)} · message "${box.host.querySelector('.field-error')?.textContent?.trim()}"`;
        }),
    },
    {
      code: "Add 'a', 'b', 'c' (four tags)",
      run: () =>
        measure(PostForm, this.env, async (box) => {
          for (const tag of ['a', 'b', 'c']) addTag(box, tag);
          await box.settle();
          return inputs(box);
        }),
    },
    {
      code: 'Lock the tags (a disabled() rule)',
      run: () =>
        measure(PostForm, this.env, async (box) => {
          box.instance.locked.set(true);
          await box.settle();
          const entry = box.host.querySelector<HTMLInputElement>('.entry')!;
          return `${inputs(box)} · entry box disabled ${entry.disabled}`;
        }),
    },
  ];
}

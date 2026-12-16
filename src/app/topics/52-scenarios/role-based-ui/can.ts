import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { CurrentUser, Permission } from './current-user';

/**
 * `<button *appCan="'delete'">`: shows the element only with that permission, and updates
 * at once when the role changes (the effect reads the role signal).
 */
@Directive({ selector: '[appCan]' })
export class Can {
  readonly appCan = input.required<Permission>();
  private readonly user = inject(CurrentUser);
  private readonly template = inject(TemplateRef);
  private readonly container = inject(ViewContainerRef);
  private shown = false;

  constructor() {
    effect(() => {
      const allowed = this.user.can(this.appCan());
      if (allowed && !this.shown) this.container.createEmbeddedView(this.template);
      if (!allowed && this.shown) this.container.clear();
      this.shown = allowed;
    });
  }
}

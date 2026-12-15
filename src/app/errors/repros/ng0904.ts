import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { mount, ReproPair } from './repro';

const PLAYER = 'https://www.youtube-nocookie.com/embed/';

// BROKEN: a plain string bound to an iframe's [src]
@Component({ selector: 'app-video', template: '<iframe [src]="url()" title="Video"></iframe>' })
class Video {
  readonly url = input(`${PLAYER}aqz-KE-bpKQ`);
}

// FIXED: checked against one known player, then marked as a trusted resource URL
@Component({
  selector: 'app-video-fixed',
  template: '<iframe [src]="src()" title="Video"></iframe>',
})
class VideoFixed {
  private readonly sanitizer = inject(DomSanitizer);
  readonly url = input(`${PLAYER}aqz-KE-bpKQ`);
  protected readonly src = computed(() =>
    this.url().startsWith(PLAYER)
      ? this.sanitizer.bypassSecurityTrustResourceUrl(this.url())
      : null,
  );
}

export default [
  {
    broken: (env) => {
      const ref = mount(Video, env);
      try {
        ref.changeDetectorRef.detectChanges(); // throws while binding [src]
      } finally {
        ref.destroy();
      }
    },
    fixed: (env) => {
      const ref = mount(VideoFixed, env);
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
    },
  },
] satisfies ReproPair[];

import { Component, DestroyRef, effect, inject, Injector, OnInit, signal } from '@angular/core';
import { render, ReproPair } from './repro';

// CASE 1, BROKEN: inject() in ngOnInit
@Component({ selector: 'app-profile', template: '' })
class Profile implements OnInit {
  ngOnInit(): void {
    inject(DestroyRef);
  }
}

// CASE 1, FIXED: inject() in a field initializer
@Component({ selector: 'app-profile-fixed', template: '' })
class ProfileFixed {
  private readonly destroyRef = inject(DestroyRef);
}

// CASE 2, BROKEN: effect() in ngOnInit
@Component({ selector: 'app-profile-effect', template: '' })
class ProfileEffect implements OnInit {
  readonly name = signal('Naruto');

  ngOnInit(): void {
    effect(() => this.name());
  }
}

// CASE 2, FIXED: effect() with the injector saved earlier
@Component({ selector: 'app-profile-effect-fixed', template: '' })
class ProfileEffectFixed implements OnInit {
  readonly name = signal('Naruto');
  private readonly injector = inject(Injector);

  ngOnInit(): void {
    effect(() => this.name(), { injector: this.injector });
  }
}

export default [
  {
    broken: (env) => render(Profile, env),
    fixed: (env) => render(ProfileFixed, env),
  },
  {
    broken: (env) => render(ProfileEffect, env),
    fixed: (env) => render(ProfileEffectFixed, env),
  },
] satisfies ReproPair[];

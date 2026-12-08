import { Component, computed, input } from '@angular/core';
import { mount, ReproPair } from './repro';

// BROKEN: a field initializer reads the required input through a method
@Component({ selector: 'app-greeting', template: '{{ greeting }}' })
class Greeting {
  readonly name = input.required<string>();
  protected readonly greeting = this.makeGreeting();

  private makeGreeting(): string {
    return 'Hi ' + this.name();
  }
}

// FIXED: computed() reads it only when the template asks
@Component({ selector: 'app-greeting-fixed', template: '{{ greeting() }}' })
class GreetingFixed {
  readonly name = input.required<string>();
  protected readonly greeting = computed(() => 'Hi ' + this.name());
}

export default [
  {
    broken: (env) => {
      const ref = mount(Greeting, env); // throws while creating the class
      ref.destroy();
    },
    fixed: (env) => {
      const ref = mount(GreetingFixed, env);
      ref.setInput('name', 'Naruto'); // what the parent's [name] binding does
      ref.changeDetectorRef.detectChanges();
      ref.destroy();
    },
  },
] satisfies ReproPair[];

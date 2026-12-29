import { TOPICS } from '@topics/topic-registry';
import type { LabPage } from '../engine/lab-page';
import { parseExercises } from './exercise-content';
import { parseCheck } from './steps';

describe('Exercise checks in words', () => {
  /** A page that writes down what the steps do. */
  const recorder = () => {
    const done: string[] = [];
    const page = {
      click: async (name: string) => void done.push(`click ${name}`),
      type: async (field: string, value: string) => void done.push(`${field} = ${value}`),
      sees: (text: string) => void done.push(`see ${text}`),
      logs: ['1', '2'],
      source: 'total = computed(() => 1)',
    };
    return { done, page: page as unknown as LabPage };
  };

  it('run their steps in order, after a name for the reader', async () => {
    const { done, page } = recorder();
    const check = parseCheck(
      'Adding works | click "Add" 2 times | type "Naruto" in "Name" | see "2"',
    );
    expect(check.name).toBe('Adding works');
    await check.run(page);
    expect(done).toEqual(['click Add', 'click Add', 'Name = Naruto', 'see 2']);
  });

  it('can start at an address, and can expect a compiler error', () => {
    expect(parseCheck('Opens | open "/users/2" | see "Goku"').startUrl).toBe('/users/2');
    expect(parseCheck('compiler says "TS2322"').compilerSays).toBe('TS2322');
  });

  it('say what is wrong in words', async () => {
    const { page } = recorder();
    await expect(parseCheck('log "1, 3"').run(page)).rejects.toThrow(
      'should be "1, 3". Now: "1, 2"',
    );
    await expect(parseCheck('code has "effect("').run(page)).rejects.toThrow('Use effect()');
    await expect(parseCheck('code has no "computed("').run(page)).rejects.toThrow(
      'not use computed()',
    );
  });

  it('stop on a step nobody knows', () => {
    expect(() => parseCheck('A name | clik "Add"')).toThrow('Unknown step: clik "Add"');
    expect(() => parseCheck('Only a name')).toThrow('no steps');
  });
});

describe('exercises.md files', () => {
  it('parse, have clear parts, and unique titles in their lesson', async () => {
    for (const topic of TOPICS) {
      const lessons = (await topic.content?.())?.default ?? {};
      for (const [slug, { exercises }] of Object.entries(lessons)) {
        if (!exercises) continue;
        const where = `${topic.slug}/${slug}`;
        const all = parseExercises((await exercises()).default);
        expect(all.length, where).toBeGreaterThan(0);
        expect(all.length, where).toBeLessThanOrEqual(3);
        expect(new Set(all.map((item) => item.slug)).size, where).toBe(all.length);

        for (const { title, kind, task, code, solution, hint, why, answers } of all) {
          const name = `${where}: ${title}`;
          expect(task.length, `${name} task`).toBeGreaterThan(15);
          expect(code.length, `${name} code`).toBeGreaterThan(20);
          expect(why.length, `${name} why`).toBeGreaterThan(40);
          if (kind === 'predict') {
            expect(answers!.filter(({ right }) => right).length, `${name} right answers`).toBe(1);
          } else {
            expect(solution, `${name} solution`).not.toBe(code);
            expect(hint!.length, `${name} hint`).toBeGreaterThan(15);
          }
        }
      }
    }
  });
});

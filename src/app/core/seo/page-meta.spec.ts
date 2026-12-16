import { clip, definitionOf, plainText } from './page-meta';

describe('Page meta helpers', () => {
  it('reads the Definition paragraph of a lesson', () => {
    const notes = '## Definition\n\nA **signal** holds a value.\n\n## Example\n\n```ts\nx\n```';
    expect(definitionOf(notes)).toBe('A **signal** holds a value.');
    expect(definitionOf('## Example\n\nno definition')).toBe('');
  });

  it('turns notes markdown into plain text', () => {
    expect(
      plainText(
        '**[[signal]]s** and [[zoneless|zoneless apps]], [[ngmodule\\|NgModule]], `inject()`',
      ),
    ).toBe('signals and zoneless apps, NgModule, inject()');
    expect(plainText('See [the docs](https://angular.dev) and\n  [[change-detection]].')).toBe(
      'See the docs and change detection.',
    );
  });

  it('cuts long text at a word, under 160 characters', () => {
    const long = 'word '.repeat(60).trim();
    const short = clip(long);
    expect(short.length).toBeLessThanOrEqual(160);
    expect(short.endsWith('word…')).toBe(true);
    expect(clip('Short text.')).toBe('Short text.');
  });
});

import {
  type Completion,
  type CompletionSource,
  snippetCompletion,
} from '@codemirror/autocomplete';
import type { EditorView } from '@codemirror/view';
import type { Suggestion } from '../_lab/lab-messages';

/** Control flow blocks, offered after an "@" in a template. */
const BLOCKS = [
  snippetCompletion('@if (${condition}) {\n  ${}\n}', { label: '@if', type: 'keyword' }),
  snippetCompletion('@else {\n  ${}\n}', { label: '@else', type: 'keyword' }),
  snippetCompletion('@for (${item} of ${items}; track ${item}) {\n  ${}\n}', {
    label: '@for',
    type: 'keyword',
  }),
  snippetCompletion('@empty {\n  ${}\n}', { label: '@empty', type: 'keyword' }),
  snippetCompletion('@switch (${value}) {\n  @case (${case}) {\n    ${}\n  }\n}', {
    label: '@switch',
    type: 'keyword',
  }),
  snippetCompletion('@defer {\n  ${}\n}', { label: '@defer', type: 'keyword' }),
  snippetCompletion('@let ${name} = ${value};', { label: '@let', type: 'keyword' }),
];

const TYPES: Record<string, string> = {
  function: 'function',
  method: 'method',
  class: 'class',
  interface: 'interface',
  type: 'type',
  keyword: 'keyword',
  property: 'property',
  getter: 'property',
};

/** CodeMirror's autocomplete, answered by TypeScript in the compiler worker. */
export function angularSuggestions(
  ask: (source: string, position: number) => Promise<Suggestion[]>,
): CompletionSource {
  return async (context) => {
    const block = context.matchBefore(/@\w*/);
    if (block && insideTemplate(context.state.doc.sliceString(0, context.pos))) {
      return { from: block.from, options: BLOCKS, validFor: /^@\w*$/ };
    }

    const word = context.matchBefore(/[\w$]*/)!;
    const afterDot = context.state.sliceDoc(word.from - 1, word.from) === '.';
    if (word.from === word.to && !afterDot && !context.explicit) return null;

    const found = await ask(context.state.doc.toString(), context.pos);
    if (context.aborted || !found.length) return null;
    return { from: word.from, options: found.map(toCompletion), validFor: /^[\w$]*$/ };
  };
}

/** An odd number of backticks before the cursor: it is inside a template string. */
const insideTemplate = (before: string) => (before.match(/`/g)?.length ?? 0) % 2 === 1;

function toCompletion({ label, kind, source }: Suggestion): Completion {
  return {
    label,
    type: TYPES[kind] ?? 'variable',
    detail: source,
    // What the file already has comes first
    boost: source ? -10 : 0,
    apply: source
      ? (view, _completion, from, to) => insertWithImport(view, label, source, from, to)
      : undefined,
  };
}

/** Types the name and adds it to the file's imports. */
function insertWithImport(
  view: EditorView,
  name: string,
  source: string,
  from: number,
  to: number,
): void {
  const code = view.state.doc.toString();
  const existing = new RegExp(`import \\{([^}]*?),?\\s*\\} from '${source}'`).exec(code);
  const change = existing
    ? { from: existing.index + 'import {'.length + existing[1].length, insert: `, ${name}` }
    : { from: 0, insert: `import { ${name} } from '${source}';\n` };
  view.dispatch({
    changes: [change, { from, to, insert: name }],
    selection: { anchor: from + change.insert.length + name.length },
    userEvent: 'input.complete',
  });
}

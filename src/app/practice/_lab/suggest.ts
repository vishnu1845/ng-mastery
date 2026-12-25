import ts from 'typescript';
import type { Suggestion } from './lab-messages';

const MAX = 150;
/** Only the packages a reader would use; not every type of the DOM. */
const PACKAGES = /^(@angular\/(?!core\/primitives)|rxjs)/;

const FUNCTION_MEMBERS = new Set(Object.getOwnPropertyNames(Function.prototype));

/**
 * Autocomplete from TypeScript's own language service, the one editors use. Inside a template it
 * suggests the members of the component's class.
 */
export function createSuggester(
  path: string,
  options: ts.CompilerOptions,
  files: Map<string, string>,
  sourceFile: (path: string) => ts.SourceFile | undefined,
): (source: string, position: number) => Suggestion[] {
  let text = '';
  let version = 0;

  const host: ts.LanguageServiceHost = {
    getCompilationSettings: () => options,
    getScriptFileNames: () => [path],
    getScriptVersion: (file) => (file === path ? String(version) : '1'),
    getScriptSnapshot(file) {
      const content = file === path ? text : files.get(file);
      return content === undefined ? undefined : ts.ScriptSnapshot.fromString(content);
    },
    getCurrentDirectory: () => '/',
    getDefaultLibFileName: () => '/lib/lib.es2022.d.ts',
    fileExists: (file) => files.has(file),
    readFile: (file) => files.get(file),
  };

  // Angular's types are parsed already: share those files instead of parsing them again
  const registry = ts.createDocumentRegistry();
  const parsedFile = (file: string, snapshot: ts.IScriptSnapshot) =>
    file === path
      ? ts.createSourceFile(
          file,
          snapshot.getText(0, snapshot.getLength()),
          ts.ScriptTarget.ES2022,
          true,
        )
      : sourceFile(file)!;
  registry.acquireDocumentWithKey = (file, _path, _host, _key, snapshot) =>
    parsedFile(file, snapshot);
  registry.updateDocumentWithKey = registry.acquireDocumentWithKey;
  registry.releaseDocumentWithKey = () => undefined;

  const service = ts.createLanguageService(host, registry);

  return (source, position) => {
    const template = inTemplate(source, position);
    if (template === 'text') return [];
    [text, position] = template ? [template.source, template.position] : [source, position];
    version++;

    const list = service.getCompletionsAtPosition(path, position, {
      includeCompletionsForModuleExports: !template,
      includeCompletionsWithInsertText: false,
    });
    const word = /[\w$]*$/.exec(text.slice(0, position))?.[0].toLowerCase() ?? '';
    const entries = list?.entries ?? [];
    // A signal is a function too: show set() and update(), not apply() and bind()
    const callable = entries.some(({ name }) => name === 'caller');
    return entries
      .filter(
        ({ name, source: from }) =>
          name.toLowerCase().startsWith(word) &&
          !name.startsWith('ɵ') &&
          !name.startsWith('__') &&
          !(callable && FUNCTION_MEMBERS.has(name)) &&
          (!from || PACKAGES.test(from)),
      )
      .slice(0, MAX)
      .map(({ name, kind, source: from }) => ({ label: name, kind, source: from }));
  };
}

/** Where Angular reads an expression: {{ … }}, [x]="…", (x)="…", @if (…), @for (…), @let. */
const EXPRESSION =
  /(\{\{[^}]*|[[(*][\w.()[\]-]+="[^"]*|@(if|else if|for|switch|case|let|when)\b[^{;]*)$/;

/**
 * In a component's template, the same question is asked inside its class: `{{ cou|` becomes
 * `this.cou|` in a method that is added only for this question.
 */
function inTemplate(
  source: string,
  position: number,
): { source: string; position: number } | 'text' | null {
  const file = ts.createSourceFile('question.ts', source, ts.ScriptTarget.ES2022, true);
  let owner: ts.ClassDeclaration | undefined;
  let template: ts.Node | undefined;

  const visit = (node: ts.Node): void => {
    if (position < node.pos || position > node.end) return;
    if (ts.isClassDeclaration(node)) owner = node;
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText() === 'template' &&
      position > node.initializer.getStart() &&
      position < node.initializer.getEnd()
    ) {
      template = node.initializer;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (!owner || !template) return null;

  const before = source.slice(template.getStart() + 1, position);
  if (!EXPRESSION.test(before)) return 'text';
  // "user().na": the whole chain, so members of members work too
  const chain = /[\w$.()!?]*$/.exec(before)?.[0].replace(/^[.()!?]+/, '') ?? '';
  const end = owner.getEnd() - 1;
  const start = `${source.slice(0, end)}\n__template() { this.${chain}`;
  return { source: `${start} }\n${source.slice(end)}`, position: start.length };
}

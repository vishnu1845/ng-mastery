import ts from 'typescript';

/** Above this many rounds without a break, a loop is treated as endless. */
const LIMIT = 200_000;

/**
 * Adds a counter to every for/while/do loop, so `while (true)` throws a clear error instead of
 * freezing the reader's tab.
 */
export function guardLoops(js: string): string {
  const file = ts.createSourceFile('app.js', js, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS);
  const inserts: { at: number; text: string }[] = [];
  let loops = 0;

  const visit = (node: ts.Node): void => {
    if (ts.isIterationStatement(node, false)) {
      const counter = `__loop${loops++}`;
      const check = `if (++${counter} > ${LIMIT}) throw new Error('This loop never ends, so it was stopped.');`;
      // `outer: for (…)`: the label must stay on the loop, or `continue outer` is a syntax error
      let outside: ts.Node = node;
      while (ts.isLabeledStatement(outside.parent)) outside = outside.parent;
      inserts.push({ at: outside.getStart(), text: `{ let ${counter} = 0; ` });
      if (ts.isBlock(node.statement)) {
        inserts.push({ at: node.statement.getStart() + 1, text: ` ${check}` });
      } else {
        inserts.push({ at: node.statement.getStart(), text: `{ ${check} ` });
        inserts.push({ at: node.statement.getEnd(), text: ' }' });
      }
      inserts.push({ at: outside.getEnd(), text: ' }' });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);

  return inserts
    .map((insert, order) => ({ ...insert, order }))
    .sort((a, b) => b.at - a.at || b.order - a.order)
    .reduce((code, { at, text }) => code.slice(0, at) + text + code.slice(at), js);
}

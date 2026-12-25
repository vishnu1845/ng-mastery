import { angularLanguage } from '@codemirror/lang-angular';
import { cssLanguage } from '@codemirror/lang-css';
import { javascript, typescriptLanguage } from '@codemirror/lang-javascript';
import { LanguageSupport } from '@codemirror/language';
import { parseMixed } from '@lezer/common';

/** TypeScript whose `template: \`…\`` is colored as an Angular template and `styles` as CSS. */
const language = typescriptLanguage.configure({
  wrap: parseMixed((node, input) => {
    if (node.name !== 'TemplateString' || node.node.parent?.name !== 'Property') return null;
    const key = node.node.parent.firstChild;
    const name = key ? input.read(key.from, key.to) : '';
    const parser =
      name === 'template' ? angularLanguage.parser : name === 'styles' ? cssLanguage.parser : null;
    // An empty template has nothing to color
    if (!parser || node.to - node.from <= 2) return null;
    return { parser, overlay: [{ from: node.from + 1, to: node.to - 1 }] };
  }),
});

export const angularTypeScript = () =>
  new LanguageSupport(language, javascript({ typescript: true }).support);

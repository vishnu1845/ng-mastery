// SECTION WHAT `ng generate` WROTE
// scripts/schematics-facts.mjs runs the installed CLI's schematics during every build and saves
// the files they wrote in /testing-lab/schematics.json. The lessons read that file.

export interface Generated {
  command: string;
  /** Path → content (null for long files the lessons only list). */
  files: Record<string, string | null>;
}

export interface SchematicsFacts {
  version: string;
  app: {
    files: string[];
    files2016: string[];
    schematics: Record<string, unknown>;
    schematics2016: Record<string, Record<string, unknown>>;
  };
  commands: Record<string, Generated>;
  apf: {
    name: string;
    version: string;
    type: string;
    sideEffects: boolean;
    module: string;
    typings: string;
    entryPoints: number;
    overlay: Record<string, string>;
    peerDependencies: Record<string, string>;
  };
  library: {
    project: {
      projectType: string;
      prefix: string;
      architect: {
        build: { builder: string; configurations?: Record<string, Record<string, string>> };
      };
    };
    paths: Record<string, string[]> | null;
  };
}

let facts: Promise<SchematicsFacts> | undefined;

export function loadSchematics(): Promise<SchematicsFacts> {
  facts ??= fetch('/testing-lab/schematics.json').then((response) => response.json());
  return facts;
}

/** The file names a command wrote, without their folders. */
export const names = (generated: Generated) =>
  Object.keys(generated.files).map((path) => path.split('/').pop()!);

/** The first file whose name ends with `suffix`, and its content. */
export function fileEnding(generated: Generated, suffix: string): string {
  const path = Object.keys(generated.files).find((name) => name.endsWith(suffix));
  return (path && generated.files[path]) ?? '';
}

/** What a generated file exports: `class OrderCard`, `const authGuard`… */
export const exported = (code: string) =>
  [...code.matchAll(/export (?:default )?(class|const|function) (\w+)/g)]
    .map((match) => `${match[1]} ${match[2]}`)
    .join(', ');

// SECTION WHAT TYPESCRIPT, ESLINT AND PRETTIER SAID
// scripts/quality-facts.mjs runs the installed tools during the build: /testing-lab/quality.json.

export interface LintMessage {
  line: number;
  rule: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface QualityFacts {
  typescript: {
    version: string;
    ngNew: Record<string, unknown>;
    angularCompilerOptions: Record<string, unknown>;
    snippets: Record<
      string,
      { code: string; strictOff: string[]; defaults: string[]; ngNew: string[] }
    >;
  };
  lint: { version: string; snippets: Record<string, { code: string; messages: LintMessage[] }> };
  format: {
    version: string;
    snippets: Record<string, { code: string; output: string; stable: boolean; check: boolean }>;
  };
}

let quality: Promise<QualityFacts> | undefined;

export function loadQuality(): Promise<QualityFacts> {
  quality ??= fetch('/testing-lab/quality.json').then((response) => response.json());
  return quality;
}

// SECTION WHAT THE INSTALLED ANGULAR SAYS ABOUT ITSELF
// scripts/whatsnew-facts.mjs reads the installed packages and runs the real migrations on small
// sample apps during every build, then saves /testing-lab/whatsnew.json. The lessons read that file.

export interface ApiTag {
  tag: 'publicApi' | 'developerPreview' | 'experimental' | 'deprecated';
  /** The version after the tag (`@publicApi 20.0` → "20.0"), or null. */
  version: string | null;
  /** The text after the tag when it is not a version. */
  text: string | null;
}

export interface MigrationInfo {
  description: string;
  version: string | null;
  hidden: boolean;
}

/** Path → content of the sample app's .ts files. */
export type Files = Record<string, string>;

export interface WhatsNewFacts {
  /** "package:symbol" → the status tags in its docs. */
  api: Record<string, ApiTag[]>;
  versions: {
    core: string;
    cli: string;
    corePeers: Record<string, string>;
    corePeersOptional: string[];
    typescript: string;
    node: string;
    updateMigrations: string;
  };
  /** `ng update`: its flags, its one-major-at-a-time rule and the error for v18 → v22. */
  update: { options: string[]; oneMajorAtATime: boolean; message: string };
  mcp: {
    tools: { name: string; readOnly: boolean; localOnly: boolean }[];
    experimentalEmpty: boolean;
    options: string[];
  };
  migrations: {
    generateList: Record<string, MigrationInfo>;
    updateList: Record<string, MigrationInfo>;
    /** The sample component and service before (`before`) and after each code migration. */
    generate: Record<string, { card: string; cart: string }>;
    update: {
      before: { card: string; tsconfig: string };
      card: string;
      app: string;
      tsconfig: string;
    };
    standalone: {
      before: Files;
      warnings: string[];
      'convert-to-standalone': Files;
      'prune-ng-modules': Files;
      'standalone-bootstrap': Files;
    };
    aiConfig: { files: Record<string, string>; byTool: Record<string, string[]> };
  };
}

let facts: Promise<WhatsNewFacts> | undefined;

export function loadWhatsNew(): Promise<WhatsNewFacts> {
  facts ??= fetch('/testing-lab/whatsnew.json').then((response) => response.json());
  return facts;
}

/** "stable since 20.0", "deprecated since 20.0"… for one symbol. */
export function status(tags: ApiTag[]): string {
  return tags
    .map(({ tag, version, text }) => {
      const name = tag === 'publicApi' ? 'stable' : tag;
      if (version) return `${name} since ${version}`;
      return text ? `${name} (${text})` : name;
    })
    .join(', ');
}

/** The lines of `after` that are not in `before`, trimmed (what a migration added). */
export function added(before: string, after: string): string[] {
  const old = new Set(before.split('\n').map((line) => line.trim()));
  return after
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !old.has(line));
}

/** The lines of `before` that are gone from `after`, trimmed (what a migration removed). */
export const removed = (before: string, after: string) => added(after, before);

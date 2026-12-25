import type { ChallengeContent } from './challenge.model';

const CODE = /^```ts\n([\s\S]*?)^```/m;

/** Reads a challenge.md: "## Task", "## Starter", "## Solution", "## Hints" and "## Why it works". */
export function parseChallenge(markdown: string): ChallengeContent {
  const sections = new Map<string, string>();
  for (const chunk of markdown.split(/^## /m).slice(1)) {
    const newline = chunk.indexOf('\n');
    sections.set(chunk.slice(0, newline).trim(), chunk.slice(newline + 1).trim());
  }
  const section = (name: string) => {
    const text = sections.get(name);
    if (!text) throw new Error(`challenge.md has no "## ${name}" section`);
    return text;
  };
  const code = (name: string) => CODE.exec(`${section(name)}\n`)?.[1] ?? '';

  return {
    task: section('Task'),
    starter: code('Starter'),
    solution: code('Solution'),
    // "1. First hint" lines; a hint can go on over the next lines
    hints: section('Hints')
      .split(/^\d+\. /m)
      .map((hint) => hint.trim())
      .filter(Boolean),
    why: section('Why it works'),
  };
}

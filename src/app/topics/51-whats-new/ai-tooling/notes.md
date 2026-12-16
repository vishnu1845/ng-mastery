## Definition

The [[angular-cli|Angular CLI]] ships two helpers for AI coding assistants. **`ng new --ai-config=<tool>`** (or `ng g ai-config` later) writes a **rules file** with Angular's current best practices (`CLAUDE.md`, `AGENTS.md` or `GEMINI.md`) plus the settings that start **`ng mcp`**, the CLI's [[mcp|MCP]] server. Through MCP the assistant can call real tools: search angular.dev, read the best practices, list the workspace's projects, run a build or a dev server, and plan the [[zoneless|zoneless]] migration.

## Example

```bash
ng new shop --ai-config=claude-code   # or cursor, gemini-cli, open-ai-codex, vscode
ng generate ai-config                 # add it to an existing workspace
```

```json
// .mcp.json (written for claude-code)
{
  "mcpServers": {
    "angular-cli": {
      "command": "npx",
      "args": ["-y", "@angular/cli", "mcp"]
    }
  }
}
```

## Key points

- **Measured in the demo** (the real `ai-config` schematic and `ng mcp` of `@angular/cli` 22.2.3):

| Measured                                   | Result                                                                                                                                                                                                                                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Files per tool                             | claude-code: `CLAUDE.md` + `.mcp.json` · cursor: `AGENTS.md` + `.cursor/mcp.json` · gemini-cli: `.gemini/GEMINI.md` + `.gemini/settings.json` · open-ai-codex: `AGENTS.md` + `.codex/config.toml` · vscode: `AGENTS.md` + `.vscode/mcp.json` |
| `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`      | the same text: 37 rules under TypeScript Best Practices, Angular Best Practices, Accessibility Requirements, Components, State Management, Templates, Services                                                                               |
| Some of its rules                          | don't write `standalone: true` or `OnPush` (both default), Signal Forms for new forms, `class` bindings instead of `ngClass`, `@if` instead of `*ngIf`, `@Service()` for new services                                                        |
| The server entry                           | `npx -y @angular/cli mcp`                                                                                                                                                                                                                    |
| `ng mcp` tools                             | 9: ai_tutor, devserver_start, devserver_stop, devserver_wait_for_build, get_best_practices, list_projects, onpush_zoneless_migration, run_target, search_documentation                                                                       |
| `--read-only` drops · `--local-only` drops | devserver_start, devserver_stop, run_target · search_documentation                                                                                                                                                                           |
| `ng mcp` flags                             | `--root --read-only --local-only --experimental-tool`                                                                                                                                                                                        |

- **Why a rules file:** assistants learned from years of older Angular code. Without the file they write `*ngIf`, `@Input()` and constructor injection; with it they follow the v22 style. Teams edit the file to add their own rules.
- **Why MCP:** the rules file is static text; the MCP server gives live answers for the installed version (`search_documentation` searches the angular.dev docs of the major version it is given, which `list_projects` reports; `get_best_practices` returns the same guide).
- **Safety switches:** `--read-only` keeps only tools that change nothing, `--local-only` keeps only tools that need no internet. Good defaults for a locked-down company laptop.
- **`ai_tutor`** turns the assistant into a step-by-step Angular teacher; **`onpush_zoneless_migration`** analyses a file and says what to change before going zoneless (read-only: it plans, the assistant edits).
- **Interview angle:** "How do you use AI with Angular safely?" A rules file in the repo so output matches the team style, the MCP server for version-correct docs, and the same review, lint and tests as human code.

## Say it like this

"The Angular CLI has two AI helpers. Ng new with ai-config writes a rules file with current best practices, like CLAUDE.md or AGENTS.md, plus the settings that start ng mcp. Ng mcp is the CLI's MCP server, so an assistant can search the docs for my version, read the best practices, list projects, run builds and plan a zoneless migration. Read-only and local-only flags limit what it can do. In the demo, the generated rules file had thirty-seven rules, and ng mcp offered nine tools."

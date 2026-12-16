import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Case, CaseList } from '../../18-rxjs-subjects/_shared/case-list';
import { loadWhatsNew } from '../_shared/whatsnew';
import { AiConfigViewer } from './ai-config-viewer';

/** The instructions file ng new writes (the same text for every tool). */
async function rules(): Promise<string> {
  return (await loadWhatsNew()).migrations.aiConfig.files['/CLAUDE.md'];
}

@Component({
  selector: 'app-ai-tooling-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CaseList, AiConfigViewer],
  templateUrl: './ai-tooling-demo.html',
  styleUrls: ['../../39-performance/_shared/perf-lesson.scss'],
})
export default class AiToolingDemo {
  protected readonly cases: Case[] = [
    {
      code: 'ng new --ai-config=<tool>: the files for each tool',
      run: async () =>
        Object.entries((await loadWhatsNew()).migrations.aiConfig.byTool)
          .map(([tool, files]) => `${tool}: ${files.map((file) => file.slice(1)).join(' + ')}`)
          .join(' · '),
    },
    {
      code: 'CLAUDE.md, AGENTS.md and .gemini/GEMINI.md: the same text?',
      run: async () => {
        const { files } = (await loadWhatsNew()).migrations.aiConfig;
        const same =
          files['/CLAUDE.md'] === files['/AGENTS.md'] &&
          files['/CLAUDE.md'] === files['/.gemini/GEMINI.md'];
        const headings = (await rules()).match(/^## .+$/gm)!.map((line) => line.slice(3));
        return `same: ${same} · ${(await rules()).match(/^\s*- /gm)!.length} rules under: ${headings.join(', ')}`;
      },
    },
    {
      code: 'Rules in that file about defaults and old APIs',
      run: async () =>
        (await rules())
          .split('\n')
          .filter((line) => /v2\d\+|Do NOT use `ngClass`|instead of `\*ngIf`/.test(line))
          .map((line) => line.replace(/^- /, '').replace(/\.$/, '').split('. ')[0])
          .join(' · '),
    },
    {
      code: 'The MCP server entry in .mcp.json',
      run: async () => {
        const { files } = (await loadWhatsNew()).migrations.aiConfig;
        const config = JSON.parse(files['/.mcp.json']) as {
          mcpServers: Record<string, { command: string; args: string[] }>;
        };
        return Object.entries(config.mcpServers)
          .map(([name, server]) => `${name}: ${server.command} ${server.args.join(' ')}`)
          .join(' · ');
      },
    },
    {
      code: 'ng mcp: the tools it offers by default',
      run: async () => {
        const { mcp } = await loadWhatsNew();
        return `${mcp.tools.length}: ${mcp.tools.map((tool) => tool.name).join(', ')} · experimental tools: ${mcp.experimentalEmpty ? 'none' : 'some'}`;
      },
    },
    {
      code: 'ng mcp --read-only and --local-only: which tools stay',
      run: async () => {
        const { tools } = (await loadWhatsNew()).mcp;
        const writes = tools.filter((tool) => !tool.readOnly).map((tool) => tool.name);
        const online = tools.filter((tool) => !tool.localOnly).map((tool) => tool.name);
        return `--read-only drops: ${writes.join(', ')} · --local-only drops: ${online.join(', ')}`;
      },
    },
    {
      code: 'ng mcp: its flags',
      run: async () => (await loadWhatsNew()).mcp.options.map((option) => `--${option}`).join(' '),
    },
  ];
}

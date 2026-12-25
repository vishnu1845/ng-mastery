/** Plain elements look good without a class, so readers can spend their time on Angular. */
export const FRAME_CSS = `
:root {
  color-scheme: dark;
  --bg: #1d1d1c; --surface: #262625; --raised: #333331; --border: #3a3a39;
  --text: #f0efec; --muted: #b5b3aa; --accent: #d98bff; --good: #4ade80; --bad: #fb7185;
}
[data-accent='ocean'] { --accent: #7dd3fc; }
[data-accent='lime'] { --accent: #a3e635; }
[data-theme='light'] {
  color-scheme: light;
  --bg: #fdfcf9; --surface: #ffffff; --raised: #f0eee6; --border: #d6d3c9;
  --text: #141413; --muted: #5d5b55; --accent: #8a1fd6; --good: #15803d; --bad: #be123c;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0; padding: 16px; background: var(--bg); color: var(--text);
  font: 15px/1.6 system-ui, sans-serif; overflow-wrap: anywhere;
}
h1, h2, h3, p, ul, ol, table, form, fieldset { margin: 0 0 12px; }
h1 { font-size: 22px; } h2 { font-size: 18px; } h3 { font-size: 16px; }
h1, h2, h3 { line-height: 1.25; }
button, input, select, textarea { font: inherit; color: inherit; }
button {
  min-height: 34px; margin: 0 6px 6px 0; padding: 4px 12px; border: 1px solid var(--border);
  border-radius: 7px; background: var(--raised); cursor: pointer;
}
button:hover { border-color: var(--muted); }
button:disabled { opacity: 0.45; cursor: not-allowed; }
input:not([type='checkbox'], [type='radio'], [type='range']), select, textarea {
  min-height: 34px; max-width: 100%; margin: 0 6px 6px 0; padding: 4px 10px;
  border: 1px solid var(--border); border-radius: 7px; background: var(--surface);
}
input[type='checkbox'], input[type='radio'], input[type='range'] { accent-color: var(--accent); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
label { display: inline-block; color: var(--muted); }
ul, ol { padding-left: 20px; }
a { color: var(--accent); }
table { border-collapse: collapse; width: 100%; }
th, td { padding: 6px 10px; border-bottom: 1px solid var(--border); text-align: left; }
code { font-family: ui-monospace, monospace; }
.card { margin: 0 0 12px; padding: 14px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); }
.active, [aria-selected='true'], [aria-pressed='true'], [aria-current] { border-color: var(--accent); color: var(--accent); }
.error { color: var(--bad); } .ok { color: var(--good); } .muted { color: var(--muted); }
.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
`;

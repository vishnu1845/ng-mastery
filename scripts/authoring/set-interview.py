"""Writes interview Q&As into the "## Say it like this" section of lesson notes.

Usage (from the repo root):  python3 scripts/authoring/set-interview.py answers.json
answers.json maps "<topic folder>/<lesson slug>" to [question, answer]:

  {"01-introduction/what-is-angular": ["What is Angular?", "Angular is ..."]}

The section becomes:

  ## Say it like this

  **Q: What is Angular?**

  "Angular is ..."

Rules for the answer (see docs/AUTHORING.md, "Interview answers"): 35-55 words, 3-4 short spoken
sentences, no "in my demo", nothing to look up. It prints the word count of each one it writes.
"""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[2] / 'src/app/topics'
SECTION = re.compile(r'(## Say it like this\n\n)(.*?)(\n\n## |\Z)', re.S)

answers = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8'))
for key, (question, answer) in answers.items():
    path = ROOT / key / 'notes.md'
    notes = path.read_text(encoding='utf-8')
    if not SECTION.search(notes):
        sys.exit(f'{key}: no "## Say it like this" section')
    if not question.endswith('?'):
        sys.exit(f'{key}: the question must end with "?"')
    body = f'**Q: {question}**\n\n"{answer}"'
    notes = SECTION.sub(lambda m: m.group(1) + body + m.group(3), notes, count=1)
    path.write_text(notes, encoding='utf-8')
    print(f'{len(answer.split()):3} words  {key}')

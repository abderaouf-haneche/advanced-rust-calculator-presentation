import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');

function desktopBlock(source) {
  const start = source.indexOf('@media (min-width: 1200px) {');
  assert.notEqual(start, -1, 'desktop media block exists');
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error('unclosed desktop media block');
}

test('desktop current-nav rule does not strip try-link highlight', () => {
  const block = desktopBlock(css);
  // The rule that resets current nav links on desktop must not match the try-link.
  const ruleRe = /([^{}]*a\[aria-current='true'\][^{]*)\{[^}]*background:\s*none/;
  const match = block.match(ruleRe);
  assert.ok(match, 'desktop aria-current background reset rule exists');
  const selector = match[1];
  assert.match(
    selector,
    /:not\(\.try-link\)/,
    'try-link must be excluded from background reset so its yellow highlight stays visible',
  );
});

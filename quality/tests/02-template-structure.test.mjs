import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../v8/templates/02-scrapbook/body.js';
import {previewStyle} from '../../v8/templates/02-scrapbook/styles.js';

test('02 template keeps its static shell and style layers connected', () => {
  assert.ok(previewBody.length > 5000);
  assert.match(previewBody, /class="[^"]*trip-/);
  assert.ok(previewStyle.length > 100000);
  assert.match(previewStyle, /\.trip-/);
});

test('02 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});

test('02 introduction labels use component styles in preview and export', () => {
  const rail = previewBody.match(/id="event-introduction">\s*<aside class="oe-editorial-rail">([\s\S]*?)<\/aside>/);
  assert.ok(rail);
  assert.doesNotMatch(rail[1], /\bstyle=/);
  assert.match(previewStyle, /#event-introduction > \.oe-editorial-rail > span\s*\{[^}]*font-size:34px!important/);
  assert.match(previewStyle, /#event-introduction > \.oe-editorial-rail > small\s*\{[^}]*font-size:clamp\(13px,1\.2vw,16px\)!important/);
});

test('02 style comments cannot silently swallow later rules', () => {
  for (const comment of previewStyle.matchAll(/\/\*([\s\S]*?)(?:\*\/|$)/g)) {
    assert.ok(comment[0].endsWith('*/'), 'unterminated style comment');
    assert.ok(!comment[1].includes('/*'), 'nested comment in ' + comment[1].slice(0, 60));
  }
});

test('02 responsive rules contain declarations at every retained breakpoint', () => {
  const css = previewStyle.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /@media[^{]+\{\s*\}/);
});

test('02 editorial sections retain the anchors used by scoped layout rules', () => {
  const site = previewBody.slice(previewBody.indexOf('<div class="trip-site">'));
  for (const [id, name] of Object.entries({
    participation: 'trip-feature',
    tickets: 'trip-ticket-section',
    'map-home': 'trip-map',
    'home-guests': 'trip-home-guests',
    updates: 'trip-news',
    community: 'trip-community'
  })) {
    const section = site.match(new RegExp('<section[^>]*id="' + id + '"[^>]*>'));
    assert.ok(section, id);
    const classes = section[0].match(/class="([^"]+)"/)[1].split(/\s+/);
    assert.ok(classes.includes(name), name);
  }
});

test('02 layout selectors do not multiply ID specificity', () => {
  const css = previewStyle.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(css, /(#[\w-]+)\1(?![\w-])/);
});

test('02 guest layouts are independent of ticket and community overrides', async () => {
  const {qaTicketsStyle} = await import('../../v8/templates/02-scrapbook/styles/qa-tickets.js');
  const {qaSocialStyle} = await import('../../v8/templates/02-scrapbook/styles/qa-social.js');
  assert.doesNotMatch(qaTicketsStyle + qaSocialStyle, /#home-guests|\.scrap-guest|\.scrap-polaroid/);
  assert.doesNotMatch(qaTicketsStyle, /\.trip-feature\b/);
});

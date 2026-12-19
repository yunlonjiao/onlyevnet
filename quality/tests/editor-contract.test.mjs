import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {template01} from '../../studio/templates/01-ip-only.js';
import {template02} from '../../studio/templates/02-scrapbook.js';
import {template03} from '../../studio/templates/03-creator-market.js';
import {template04} from '../../studio/templates/04-creator-catalogue.js';
import {template05} from '../../studio/templates/05-live-poster.js';
import {template06} from '../../studio/templates/06-band-live.js';
import {template07} from '../../studio/templates/07-tea-party.js';
import {template08} from '../../studio/templates/08-birthday.js';
import {validateIpOnlyTemplateDefinition} from '../../studio/templates/ip-only-core-contract.js';

const templates=[template01,template02,template03,template04,template05,template06,template07,template08];

test('every template exposes an editor contract', () => {
  for(const template of templates){
    assert.equal(typeof template.editor,'object',template.id);
  }
});

test('all templates satisfy the same core contract', () => {
  for(const template of templates){
    assert.deepEqual(validateIpOnlyTemplateDefinition(template),[],template.id);
  }
});

test('editor-only template differences live in the contract', () => {
  assert.equal(template01.editor.heroTitleMode,'three-line');
  assert.equal(template02.editor.hideGuestToggle,true);
  assert.equal(template02.editor.homeMapImage,true);
  assert.equal(template04.editor.bookHeroCrop,true);
  assert.deepEqual(template04.editor.hiddenCollections,['explore']);
  assert.deepEqual(template08.editor.hideAddCollections,['featuredActivities']);
  assert.equal(template03.editor.guideLabel,'创作展指南');
  assert.equal(template05.editor.guideLabel,'观演秩序');
  assert.equal(template02.editor.imageSlots.heroImage.ratio,16/9);
  assert.equal(template05.editor.imageSlots.heroImage.ratio,3/5);
});

test('editor modules do not branch on template ids', () => {
  const dir=fileURLToPath(new URL('../../studio/editor', import.meta.url));
  const offenders=[];
  for(const file of fs.readdirSync(dir)){
    if(!file.endsWith('.js'))continue;
    const source=fs.readFileSync(path.join(dir,file),'utf8');
    if(/templateId\s*(===|!==)\s*['"]/.test(source))offenders.push(file);
    if(/['"]0[1-8]-[a-z-]+['"]/.test(source))offenders.push(file);
  }
  assert.deepEqual([...new Set(offenders)],[]);
});

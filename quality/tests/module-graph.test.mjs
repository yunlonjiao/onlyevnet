import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeModules} from '../scripts/module-graph.mjs';
import {ownMapSection} from '../../studio/templates/shared-sections.js';

test('relative reexports and lazy imports expose cycles across URL styles',()=>{
  const result = analyzeModules(new Map([
    ['admin/a.js',"export * from './b.js'"],
    ['admin/b.js',"import('/admin/a.js?v=1')"]
  ]));
  assert.deepEqual(result.errors,['cycle: admin/a.js → admin/b.js → admin/a.js']);
});
test('module boundaries cover relative paths and Worker imports',()=>{
  const {errors} = analyzeModules(new Map([
    ['studio/templates/a.js',"import '../editor/b.js'"],
    ['studio/editor/b.js',''],
    ['cloud/src/a.js',"import '/studio/editor/b.js'"]
  ]));
  assert.equal(errors.length,2);
  assert.ok(errors.every(e=>e.startsWith('forbidden dependency')));
});
test('HTML entry checks ignore comments and strings',()=>{
  const result = analyzeModules(new Map([
    ['signup/index.html',`<script src="main.js"></script><script>// import 'x'
    "import './fake.js'"; import('./missing.js')</script>`],
    ['signup/main.js','']
  ]));
  assert.deepEqual(result.errors,['missing module: signup/index.html → signup/missing.js']);
});
test('map sections supply a readable default route title',()=>{
  const html = ownMapSection('test',{ey:'MAP',title:'地图'});
  assert.match(html,/交通路线/);
  assert.doesNotMatch(html,/undefined/);
});

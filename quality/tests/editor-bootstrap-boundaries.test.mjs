import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=name=>readFileSync(new URL('../../studio/editor/'+name,import.meta.url),'utf8');

test('desktop and mobile editor controls have independent bootstrap boundaries', () => {
  const app=readFileSync(new URL('../../studio/app.js',import.meta.url),'utf8');
  assert.match(app,/from '\/studio\/editor\/studio-mobile-bootstrap\.js'/);
  assert.match(app,/from '\/studio\/editor\/studio-desktop-bootstrap\.js'/);
  assert.ok(!app.includes('studio-mobile-runtime.js'),'app must not import the mobile runtime directly');
  assert.ok(!app.includes('studio-device.js'),'app must not import desktop device wiring directly');
  const mobile=read('studio-mobile-bootstrap.js');
  assert.match(mobile,/from '\.\/studio-mobile-runtime\.js'/);
  assert.equal(/from ['"][^'"]*app\.js['"]/.test(mobile),false);
  const desktop=read('studio-desktop-bootstrap.js');
  assert.match(desktop,/from '\.\/studio-device\.js'/);
  assert.match(desktop,/from '\.\/studio-preview-tab\.js'/);
  assert.ok(!desktop.includes('studio-mobile-runtime.js'));
  const native=readFileSync(new URL('../../studio/mobile/mobile-native.js',import.meta.url),'utf8');
  assert.match(native,/from '\.\.\/shared\/editor-messages\.js'/);
  assert.ok(!native.includes("type: 'OE_SET_MODE'"));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';
import {SPONSOR_FIELDS,CUSTOM_PAGE_FIELDS,CUSTOM_PAGE_ITEM_FIELDS,GUEST_FIELDS,BOOTH_FIELDS,PRODUCT_FIELDS,PARTICIPATION_FIELDS,SCHEDULE_ITEM_FIELDS,TEMPLATE_APPEARANCE_FIELDS} from '../../studio/shared/visitor-object-contracts.js';

// G13/G14: explicit object contracts include the objects whose defaults are [].
test('G13/G14 empty-array business objects have independent member contracts', () => {
  assert.deepEqual([...SPONSOR_FIELDS],['id','name','level','url','logo']);
  assert.deepEqual([...CUSTOM_PAGE_ITEM_FIELDS],['id','title','meta','text','image','url']);
  assert.ok(CUSTOM_PAGE_FIELDS.includes('items'));
  assert.deepEqual([...TEMPLATE_APPEARANCE_FIELDS],['theme','paletteColor','heroTitleColor','heroTitleAccentColor','heroTitleSize']);
});

// G16: fresh objects written by editor creation paths are fully inside contracts.
test('G16 editor-created objects conform to visitor contracts without dropping writer fields', () => {
  const editorSamples={
    sponsors:{id:'sp',name:'New',level:'partner',url:'',logo:''},
    guests:{id:'g',guestType:'person',name:'New',role:'GUEST',works:'',intro:'',image:'',socialLinks:[]},
    booths:{id:'b',no:'',name:'New',logo:'',type:'',intro:'',street:'',products:[]},
    products:{id:'p',name:'New',tag:'',price:'',note:'',image:''},
    participation:{id:'pa',preset:'custom',activityType:'general',title:'New',text:'',detail:'',participationMode:'自由参加',requirements:'',rules:'',signingRules:'',activityLocation:'',availabilityNote:'',setlist:'',image:'',target:'activities',url:'',guestIds:[]},
    schedule:{id:'s',time:'12:00',title:'New',stage:'MAIN STAGE',detail:'',participationId:'',guestIds:[],registrationUrl:''}
  };
  const contracts={sponsors:SPONSOR_FIELDS,guests:GUEST_FIELDS,booths:BOOTH_FIELDS,products:PRODUCT_FIELDS,participation:PARTICIPATION_FIELDS,schedule:SCHEDULE_ITEM_FIELDS};
  for(const [kind,sample] of Object.entries(editorSamples))for(const key of Object.keys(sample))assert.ok(contracts[kind].includes(key),kind+'.'+key+' must be contracted');
});

test('G17/G18/G19 visitor pruning never mutates project, keeps unknown history, hides other-template appearance', () => {
  const project={templateId:'03-creator-market',theme:'green',ribbon1:'old',futurePrivate:{x:1},sponsors:[{id:'sp',name:'A',level:'gold',logo:'',url:'',unknown:'keep-in-project'}],guests:[{id:'g',name:'G',socialLinks:[{id:'gl',url:'https://example.test'}],unknown:2}],templateAppearance:{'01-ip-only':{theme:'red'},'03-creator-market':{theme:'green'}}};
  const source=structuredClone(project);
  const state=visitorSnapshot(project,'live').state;
  assert.equal(state.theme,'green','current top-level presentation has priority');
  assert.equal('templateAppearance' in state,false);
  assert.equal('unknown' in state.sponsors[0],false);
  assert.equal('unknown' in state.guests[0],false);
  assert.deepEqual(state.guests[0].socialLinks,[{id:'gl',url:'https://example.test'}]);
  assert.deepEqual(project,source,'complete project and unknown fields remain intact');
});

test('G15/G20 snapshot entry is shared by preview and export and writer metadata exists', () => {
  const main=readFileSync(new URL('../../studio/renderer/main.js',import.meta.url),'utf8');
  const exporter=readFileSync(new URL('../../studio/renderer/export-runtime.js',import.meta.url),'utf8');
  assert.match(main,/visitorSnapshot\(/);
  assert.match(exporter,/visitorSnapshot\(/);
  const meta=readFileSync(new URL('../../studio/editor/studio-collection-meta.js',import.meta.url),'utf8');
  for(const field of ['name','level','logo','url'])assert.match(meta,/sponsors:|fields:/);
  assert.ok(GUEST_FIELDS.length>=10&&PRODUCT_FIELDS.length===7);
  assert.ok(PRODUCT_FIELDS.includes('imageThumb'),'optional card thumbnail field is retained; legacy image-only products remain valid');
});

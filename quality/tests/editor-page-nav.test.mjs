import test from 'node:test';
import assert from 'node:assert/strict';
import {pageContentItems} from '../../v8/editor/studio-page-nav.js';
import {template03} from '../../v8/templates/03-creator-market.js';
import {template04} from '../../v8/templates/04-creator-catalogue.js';

const config={
  home:[
    {tool:'hero',label:'主视觉'},
    {tool:'basic',label:'基本信息'},
    {tool:'lifecycle',label:'活动状态'},
    {tool:'traffic',label:'交通到达'},
    {collection:'guide',label:'规则与须知'},
    {collection:'explore',label:'继续探索'},
    {collection:'tickets',label:'票务'},
    {collection:'updates',label:'最新公告'}
  ]
};

test('03 home content comes from the template editor contract', () => {
  const labels=pageContentItems({page:'home',state:{templateId:'03-creator-market'},template:template03,config}).map(x=>x.label);
  assert.deepEqual(labels,['基本信息','横幅','活动状态','场地图','交通到达','赞助','最新公告','票务','社群','规则与须知']);
});

test('04 home content is a fixed template-owned list', () => {
  const labels=pageContentItems({page:'home',state:{templateId:'04-creator-catalogue'},template:template04,config}).map(x=>x.label);
  assert.deepEqual(labels,['基本信息','封面图','活动状态','最新公告','入场票','场地图','参展社团与制品','街道','交通到达','入场与须知','社群','赞助']);
});

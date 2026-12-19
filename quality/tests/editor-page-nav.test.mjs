import test from 'node:test';
import assert from 'node:assert/strict';
import {pageContentItems} from '../../studio/editor/studio-page-nav.js';
import {template03} from '../../studio/templates/03-creator-market.js';
import {template04} from '../../studio/templates/04-creator-catalogue.js';
import {template02} from '../../studio/templates/02-scrapbook.js';
import {template05} from '../../studio/templates/05-live-poster.js';
import {template06} from '../../studio/templates/06-band-live.js';
import {template07} from '../../studio/templates/07-tea-party.js';
import {template08} from '../../studio/templates/08-birthday.js';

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
  assert.deepEqual(labels,['基本信息','横幅','活动状态','场地图','交通到达','最新公告','票务','购票平台','社群','赞助','规则与须知']);
});

test('04 home content is a fixed template-owned list', () => {
  const labels=pageContentItems({page:'home',state:{templateId:'04-creator-catalogue'},template:template04,config}).map(x=>x.label);
  assert.deepEqual(labels,['基本信息','封面图','活动状态','最新公告','入场票','购票平台','场地图','参展社团与制品','交通到达','入场与须知','社群','赞助']);
});

test('02 and 05-08 keep their explicit home content order', () => {
  const labels=t=>pageContentItems({page:'home',state:{templateId:t.id},template:t,config}).map(x=>x.label);
  assert.deepEqual(labels(template02),['基本信息','活动状态','主视觉','活动简介','重要更新','活动精选','票务','购票平台','场地图','嘉宾阵容','社群','赞助']);
  assert.deepEqual(labels(template05),['基本信息','活动状态','主视觉','最新公告','票务','购票平台','场地图','出演阵容','现场活动','活动日程','观演秩序','社群','赞助']);
  assert.deepEqual(labels(template06),['基本信息','活动状态','主视觉','滚动公告','最新消息','门票','购票平台','场地','出演乐队','活动日程','现场企划','入场须知','社群','赞助']);
  assert.deepEqual(labels(template07),['基本信息','活动状态','主视觉','茶会通知','今天玩什么','当天流程','参加方式','购票平台','场地','同席的人','参加须知','社群','赞助']);
  assert.deepEqual(labels(template08),['基本信息','活动状态','主视觉','最新消息','应援内容','赠品与领取','购票平台','当天安排','协力的人','场地','入场须知','社群','赞助']);
});

test('02 desktop navigation adds explore after the map only on desktop', () => {
  const args={page:'home',state:{templateId:template02.id},template:template02,config};
  const desktop=pageContentItems({...args,desktop:true});
  assert.equal(desktop[desktop.findIndex(item=>item.tool==='map')+1].collection,'explore');
  assert.equal(pageContentItems({...args,desktop:false}).some(item=>item.collection==='explore'),false);
});

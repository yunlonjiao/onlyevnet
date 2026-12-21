import test from 'node:test';
import assert from 'node:assert/strict';
import {exportCsv,signupExportColumns} from '../../admin/signup-export.js';

const entry=(createdAt,status,fields,answers)=>({createdAt,status,fields,answers});

test('CSV keeps old answers under their original field after a field is deleted',()=>{
  const older=entry('2026-01-01','approved',
    [{id:'f1',label:'姓名'},{id:'f2',label:'角色'},{id:'f3',label:'联系方式'}],
    [{fieldId:'f1',label:'姓名',value:'小明'},{fieldId:'f2',label:'角色',value:'兔子'},{fieldId:'f3',label:'联系方式',value:'wx-old'}]);
  const newer=entry('2026-01-02','pending',
    [{id:'f2',label:'角色'},{id:'f-new',label:'备注'}],
    [{fieldId:'f2',label:'角色',value:'兔子'},{fieldId:'f-new',label:'备注',value:'新问题'}]);
  const form={config:{fields:[{key:'f2',label:'角色'},{key:'f-new',label:'备注'}]}};
  assert.deepEqual(signupExportColumns(form,[newer,older]).map(c=>c.label),['姓名','角色','联系方式','备注']);
  const rows=exportCsv(form,[newer,older]).replace(/^\uFEFF/,'').split('\r\n');
  assert.equal(rows[0],'"提交时间","姓名","角色","联系方式","备注","状态"');
  assert.match(rows[1],/^"[^"]+","","兔子","","新问题","待审核"$/,'the newer entry is not shifted by the deleted first field');
  assert.match(rows[2],/"小明","兔子","\twx-old","","已通过"$/);
});

test('CSV follows a renamed field to its latest label without losing old columns',()=>{
  const older=entry('2026-01-01','pending',[{id:'f2',label:'旧角色名'}],[{fieldId:'f2',label:'旧角色名',value:'A'}]);
  const newer=entry('2026-01-02','pending',[{id:'f2',label:'新角色名'}],[{fieldId:'f2',label:'新角色名',value:'B'}]);
  const form={config:{fields:[{key:'f2',label:'新角色名'}]}};
  assert.deepEqual(signupExportColumns(form,[newer,older]).map(c=>c.label),['新角色名']);
  const rows=exportCsv(form,[newer,older]).replace(/^\uFEFF/,'').split('\r\n');
  assert.match(rows[1],/"B","待审核"$/);
  assert.match(rows[2],/"A","待审核"$/);
});

test('legacy answers without field ids still match surviving labels by name',()=>{
  const legacy=entry('2026-01-01','approved',undefined,
    [{label:'联系方式',value:'wx'},{label:'角色',value:'兔子'}]);
  const form={config:{fields:[{key:'f3',label:'角色'},{key:'f4',label:'联系方式'}]}};
  const rows=exportCsv(form,[legacy]).replace(/^\uFEFF/,'').split('\r\n');
  assert.equal(rows[0],'"提交时间","角色","联系方式","状态"');
  assert.match(rows[1],/"兔子","\twx","已通过"$/);
});

test('deleted and renamed legacy questions keep their answers outside new columns',()=>{
  const legacy=entry('2026-01-01','approved',undefined,[
    {label:'姓名',value:'Alice'},{label:'角色',value:'主唱'},{label:'联系方式',value:'123'}
  ]);
  const form={config:{fields:[{key:'role',label:'角色'},{key:'phone',label:'手机'}]}};
  const rows=exportCsv(form,[legacy]).split('\r\n');
  assert.match(rows[1],/"主唱","","Alice","\t123","已通过"$/);
});

test('CSV separates original waitlist placement from the final review status',()=>{
  const entries=[{...entry('today','approved',[],[]),waitlisted:true},entry('yesterday','pending',[],[])];
  const csv=exportCsv({config:{fields:[]}},entries);
  assert.match(csv,/"提交时是否候补","状态"/);
  assert.match(csv,/"today","是","已通过"/);
  assert.match(csv,/"yesterday","否","待审核"/);
});

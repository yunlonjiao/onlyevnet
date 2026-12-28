import {csvCell} from './csv-safe.js';
/* Pure sign-up export helpers. Field identity is the permanent field key stored
   with every answer since migration 0008; legacy answers retain unmatched fields separately. */
export const SIGNUP_STATUS={pending:'待审核',approved:'已通过',rejected:'已拒绝',cancelled:'已取消'};
/** @typedef {import('../studio/shared/contracts.js').SignupForm} SignupForm */
/** @typedef {import('../studio/shared/contracts.js').SignupEntry} SignupEntry */

/**
 * @param {SignupForm} form
 * @param {SignupEntry[]} entries
 * @returns {Array<{key: string, label: string}>}
 */
export function signupExportColumns(form,entries){
  const columns=new Map();
  // Oldest first: a field that was deleted still gets its historical column.
  for(const entry of [...entries].reverse()){
    for(const field of entry.fields||[]) if(field?.id&&!columns.has(field.id)) columns.set(field.id,{key:field.id,label:field.label||''});
  }
  for(const field of form?.config?.fields||[]) if(field?.key&&!columns.has(field.key)) columns.set(field.key,{key:field.key,label:field.label||''});
  // The newest snapshot owns the header text when a field was renamed.
  for(const entry of [...entries].reverse()){
    for(const field of entry.fields||[]) if(field?.id&&columns.has(field.id)&&field.label) columns.get(field.id).label=field.label;
  }
  const known=[...columns.values()];
  for(const entry of entries){
    for(const {key,label} of resolveAnswers(entry,known)){
      if(!columns.has(key))columns.set(key,{key,label});
    }
  }
  return [...columns.values()];
}

function resolveAnswers(entry,columns){
  const answers=entry.answers||[];
  return answers.map(answer=>{
    const label=answer.label||'未命名';
    const id=answer.fieldId;
    const value=String(answer.value??'');
    return id?{key:id,label,value}:null;
  }).filter(Boolean);
}

/**
 * @param {SignupForm} form
 * @param {SignupEntry[]} entries
 * @returns {string}
 */
export function exportCsv(form,entries){
  const columns=signupExportColumns(form,entries);
  const withWaitlist=entries.some(entry=>entry.waitlisted);
  const rows=[['提交时间',...columns.map(column=>column.label),...(withWaitlist?['提交时是否候补']:[]),'状态']];
  for(const entry of entries){
    const values=new Map(resolveAnswers(entry,columns).map(({key,value})=>[key,value]));
    rows.push([
      entry.createdAt,
      ...columns.map(column=>values.get(column.key)??''),
      ...(withWaitlist?[entry.waitlisted?'是':'否']:[]),
      SIGNUP_STATUS[entry.status]||entry.status
    ]);
  }
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}

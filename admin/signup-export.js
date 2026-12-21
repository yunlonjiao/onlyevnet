/* Pure sign-up export helpers. Field identity is the permanent field key stored
   with every answer since migration 0008; legacy answers retain unmatched fields separately. */
export const SIGNUP_STATUS={pending:'待审核',approved:'已通过',rejected:'已拒绝',cancelled:'已取消'};
const csvCell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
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

// Never use the current form position to identify a historical answer.
function resolveAnswers(entry,columns){
  const answers=entry.answers||[];
  const counts=new Map();
  for(const {label} of answers)counts.set(label,(counts.get(label)||0)+1);
  return answers.map((answer,index)=>{
    const field=entry.fields?.[index];
    const label=answer.label||field?.label||'未命名';
    const id=answer.fieldId||field?.id;
    const value=String(answer.value??'');
    if(id)return {key:id,label,value};
    const hits=columns.filter(c=>!c.key.startsWith('legacy:')&&c.label===label);
    if(hits.length===1&&counts.get(label)===1)return {key:hits[0].key,label,value};
    return {key:'legacy:'+index+':'+label,label:'历史第'+(index+1)+'项 · '+label,value};
  });
}

/**
 * @param {SignupForm} form
 * @param {SignupEntry[]} entries
 * @returns {string}
 */
export function exportCsv(form,entries){
  const columns=signupExportColumns(form,entries);
  const textColumns=columns.map(column=>/联系|QQ|微信|手机|电话|账号|ID/i.test(column.label));
  const withWaitlist=entries.some(entry=>entry.waitlisted);
  const rows=[['提交时间',...columns.map(column=>column.label),...(withWaitlist?['提交时是否候补']:[]),'状态']];
  for(const entry of entries){
    const values=new Map(resolveAnswers(entry,columns).map(({key,value})=>[key,value]));
    rows.push([
      entry.createdAt,
      ...columns.map((column,index)=>{
        const value=values.get(column.key)??'';
        return textColumns[index]&&value!==''?'\t'+value:value;
      }),
      ...(withWaitlist?[entry.waitlisted?'是':'否']:[]),
      SIGNUP_STATUS[entry.status]||entry.status
    ]);
  }
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}

/* Pure sign-up export helpers. Field identity is the permanent field key stored
   with every answer since migration 0008; old entries fall back to label/index. */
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
  return [...columns.values()];
}

/**
 * @param {SignupEntry} entry
 * @param {SignupForm} form
 * @param {Array<{key: string, label: string}>} columns
 * @returns {Map<string, string>}
 */
function answerValues(entry,form,columns){
  const answers=Array.isArray(entry.answers)?entry.answers:[];
  const values=new Map();
  if(answers.some(answer=>answer?.fieldId)){
    for(const answer of answers) if(answer?.fieldId) values.set(answer.fieldId,String(answer.value??''));
    return values;
  }
  if(Array.isArray(entry.fields)&&entry.fields.length){
    for(const [index,field] of entry.fields.entries()) if(field?.id) values.set(field.id,String(answers[index]?.value??''));
    return values;
  }
  // Legacy entries only stored labels. Match a unique label first, then keep
  // the old positional fallback for questions that were renamed.
  for(const answer of answers){
    const hits=columns.filter(column=>column.label===String(answer?.label??''));
    if(hits.length===1&&!values.has(hits[0].key)) values.set(hits[0].key,String(answer?.value??''));
  }
  const current=form?.config?.fields||[];
  for(const [index,answer] of answers.entries()){
    const key=current[index]?.key;
    if(key&&!values.has(key)) values.set(key,String(answer?.value??''));
  }
  return values;
}

/**
 * @param {SignupForm} form
 * @param {SignupEntry[]} entries
 * @returns {string}
 */
export function exportCsv(form,entries){
  const columns=signupExportColumns(form,entries);
  const textColumns=columns.map(column=>/联系|QQ|微信|手机|电话|账号|ID/i.test(column.label));
  const rows=[['提交时间',...columns.map(column=>column.label),'状态']];
  for(const entry of entries){
    const values=answerValues(entry,form,columns);
    rows.push([
      entry.createdAt,
      ...columns.map((column,index)=>{
        const value=values.get(column.key)??'';
        return textColumns[index]&&value!==''?'\t'+value:value;
      }),
      SIGNUP_STATUS[entry.status]||entry.status
    ]);
  }
  return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}

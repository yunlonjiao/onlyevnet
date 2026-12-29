export function openTemplateDraft(template,saved){
  const defaults=structuredClone(template.defaults);
  return {...defaults,...(saved||{})};
}

// Neutralise spreadsheet formulas in every untrusted text cell before CSV quoting.
export function csvCell(value){
  let text=String(value??'');
  if(/^[\s]*[=+\-@]/.test(text)||/^[\t\r]/.test(text))text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}

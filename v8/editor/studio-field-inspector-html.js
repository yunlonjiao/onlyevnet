export function taglineEditorHtml(value,escapeHtml){
  return '<div class="item-fields"><label><span>活动介绍</span><textarea id="fieldInput" data-path="tagline">'+escapeHtml(value||'')+'</textarea></label></div>';
}

export function fieldEditorHtml(path,value,escapeHtml){
  return '<div class="item-fields"><label><span>内容</span><textarea id="fieldInput" data-path="'+escapeHtml(path)+'">'+escapeHtml(value)+'</textarea></label></div>';
}

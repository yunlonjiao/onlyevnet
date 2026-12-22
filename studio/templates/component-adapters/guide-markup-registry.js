import {templateAdapterOverride} from './template-extension.js';
// Per-template guide card adapters.
export const guideMarkupRegistry=Object.freeze({
  '03-creator-market':({common,n,label,title,text,navigation,image})=>'<article class="cm-guide"'+common+'><div class="cm-guide-icon">'+n+'</div><div class="cm-guide-body"><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '04-creator-catalogue':({common,n,label,title,text,navigation,image})=>'<article class="cc-guide"'+common+'><span class="cc-guide-no">注意事項 '+n+'</span><div class="cc-guide-body"><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '06-band-live':({common,n,label,title,text,navigation,image})=>'<article class="bl-note guide-card"'+common+'><div class="bl-note-no">'+n+'</div><div class="bl-note-body"><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '07-tea-party':({common,label,title,text,navigation,image})=>'<article class="tp-rule"'+common+'><div class="tp-rule-card"><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '08-birthday':({common,n,label,title,text,navigation,image})=>'<article class="bd-tip"'+common+'><span class="bd-tip-pin">'+n+'</span><div><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '02-scrapbook':({common,n,label,title,text,navigation,image})=>'<article class="scrap-guide"'+common+'><span>NOTE '+n+'</span><div><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '03-school-festival':({common,n,label,title,text,navigation,image})=>'<article class="school-guide"'+common+'><div class="school-guide-no">'+n+'</div><div><span>'+label+'</span><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '04-museum-editorial':({common,n,label,title,text,navigation,image})=>'<article class="museum-guide"'+common+'><aside>'+n+' / '+label+'</aside><div><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '05-live-poster':({common,n,label,title,text,navigation,image})=>'<article class="live-guide guide-card"'+common+'><span>'+n+'</span><div><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>',
  '06-expo-catalogue':({common,n,label,title,text,navigation,image})=>'<article class="expo-guide-row"'+common+'><span>G-'+n+'</span><div>'+label+'</div><div><h3>'+title+'</h3>'+text+'</div><div>'+navigation+'</div>'+image+'</article>'
});

export function guideMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'guideMarkup');
  if(override)return override;
  return Object.hasOwn(guideMarkupRegistry,id)?guideMarkupRegistry[id]:null;
}

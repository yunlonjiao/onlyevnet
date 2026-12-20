import {boothStreetName} from '../shared/booth-street.js';
import {streetGroups} from './street-spotlight.js';

export function createStreetFilter({getState,qa,mount,showBooths}){
  let bound=false;
  const escStreet=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function applyStreetFilter(name){
    const state=getState(),picked=String(name||'');
    const boothById=new Map((state.booths||[]).map(b=>[String(b.id),b]));
    qa('[data-directory-card]').forEach(card=>{
      const booth=boothById.get(String(card.dataset.boothId));
      const street=booth?boothStreetName(booth):String(card.dataset.street||'');
      card.hidden=!!picked&&street!==picked;
    });
    const bar=mount('street-filter');
    if(bar){bar.dataset.street=picked;bar.querySelectorAll('[data-street-pick]').forEach(b=>b.classList.toggle('active',(b.dataset.streetPick||'')===picked));}
    const box=mount('booths','#booths .booth-directory-rich');
    if(box){const shown=qa('[data-directory-card][data-kind="booth"]').filter(c=>!c.hidden).length;box.dataset.streetShown=String(shown);}
  }
  function bindStreetFilter(){
    const state=getState(),bar=mount('street-filter');
    if(!bar)return;
    const groups=streetGroups(state),picked=String(bar.dataset.street||'');
    bar.innerHTML='<button type="button" class="cm-street-pick'+(picked?'':' active')+'" data-street-pick="">全部<b>'+(state.booths||[]).length+'</b></button>'+
      groups.map(g=>'<button type="button" class="cm-street-pick'+(picked===g.name?' active':'')+'" data-street-pick="'+escStreet(g.name)+'">'+escStreet(g.name)+'<b>'+g.count+'</b></button>').join('');
    const boothById=new Map((state.booths||[]).map(b=>[String(b.id),b]));
    qa('[data-directory-card][data-kind="booth"]').forEach(card=>{
      if(card.querySelector('.cm-booth-street'))return;
      const booth=boothById.get(String(card.dataset.boothId));
      const street=booth?boothStreetName(booth):String(card.dataset.street||'');
      if(!street)return;
      const tag=document.createElement('span');tag.className='cm-booth-street';tag.textContent=street;
      const no=card.querySelector('[data-oe-field$=".no"]');
      if(no&&no.parentElement){no.parentElement.insertBefore(tag,no);}
      else{(card.querySelector('.booth-card-head')||card).prepend(tag);}
    });
    if(!bound){
      bound=true;
      document.addEventListener('click',e=>{
        const pick=e.target.closest?.('[data-street-pick]');
        if(pick){e.preventDefault();applyStreetFilter(pick.dataset.streetPick||'');return}
        const jump=e.target.closest?.('[data-street-jump]');
        if(jump){e.preventDefault();goBooths(jump.dataset.streetJump||'');return}
        const tile=e.target.closest?.('[data-spotlight-booth]');
        if(tile&&!e.target.closest?.('[data-spotlight-step]')){e.preventDefault();goBooths('',tile.dataset.spotlightBooth||'',tile.dataset.spotlightProduct||'',tile.dataset.spotlightProductName||'');}
      });
    }
  }
  function goBooths(street,boothId,productId,productName){
    applyStreetFilter(street||'');
    const link=document.querySelector('a[data-page-link="booths"]');
    if(link)link.click(); else showBooths();
    const focus=()=>{
      if(productId){
        const tab=document.querySelector('[data-directory-view-btn="products"]');
        if(tab&&tab.getAttribute('aria-selected')!=='true')tab.click();
        const find=()=>document.querySelector('[data-directory-card][data-kind="product"][data-product-id="'+String(productId).replace(/"/g,'')+'"]');
        let card=find();
        if(!card&&productName){
          const input=document.querySelector('[data-directory-search]');
          if(input){input.value=productName;input.dispatchEvent(new Event('input',{bubbles:true}))}
          card=find();
        }
        if(card){card.scrollIntoView({block:'center',behavior:'auto'});return}
      }
      try{window.scrollTo(0,0)}catch{}
    };
    requestAnimationFrame(focus);setTimeout(focus,220);
  }
  return {bindStreetFilter};
}

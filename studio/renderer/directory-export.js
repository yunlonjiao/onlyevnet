import {createDirectoryRenderer} from './directory-cards.js';
import {normalizeDirectoryQuery,visibleDirectoryPage} from './directory-query.js';

// Gated page-only exports carry only the first directory page as static HTML.
// The full project data stays in the visitor snapshot; the standalone runtime
// (and later pages) use the same shared pure card renderer.
export function renderStandaloneDirectory(clone,state,esc){
  const boxes=[...clone.querySelectorAll('.booth-directory-rich[data-directory-page-only="1"]')];
  if(!boxes.length)return;
  const renderer=createDirectoryRenderer({state,mode:'visitor',normalizeSearch:normalizeDirectoryQuery,esc});
  const wish={booths:[],products:[]},perPage=16;
  for(const box of boxes){
    const booths=box.querySelector('[data-directory-grid="booths"]'),products=box.querySelector('[data-directory-grid="products"]');
    if(!booths||!products)continue;
    const first=visibleDirectoryPage(renderer.model.booths,'booths','',false,'',wish,1,perPage,'');
    booths.innerHTML=first.visible.map(index=>renderer.render('booths',index,wish)).join('');
    products.innerHTML='';
    booths.hidden=false;products.hidden=true;
    Object.assign(box.dataset,{
      directoryView:'booths',directoryPage:'1',directorySaved:'0',
      boothQuery:'',productQuery:'',directoryBoothFilter:'',directoryBoothLabel:'',directoryStreetFilter:''
    });
    delete box.dataset.streetShown;
    box.querySelectorAll('[data-directory-view-btn]').forEach(button=>{
      const selected=button.dataset.directoryViewBtn==='booths';
      button.classList.toggle('active',selected);button.setAttribute('aria-selected',String(selected));
    });
    const saved=box.querySelector('button[data-directory-saved]');
    saved?.classList.remove('active');
    if(saved?.firstChild)saved.firstChild.nodeValue='收藏社团 ';
    const count=box.querySelector('[data-wishlist-count]');if(count)count.textContent='0';
    const search=box.querySelector('[data-directory-search]');if(search)search.value='';
    box.querySelector('[data-directory-search-clear]')?.setAttribute('hidden','');
    const empty=box.querySelector('.booth-no-result');if(empty)empty.hidden=true;
    const context=box.querySelector('[data-directory-context]');
    if(context){context.hidden=true;const label=context.querySelector('span');if(label)label.textContent=''}
    const pager=box.querySelector('.directory-pagination');
    if(pager)pager.innerHTML=first.total>perPage?
      '<button type="button" data-directory-page="1" disabled>←</button><span>1 / '+first.pages+'</span><button type="button" data-directory-page="2">→</button>':'';
  }
}

/* Venue maps for every template. venueMap.image stays the first map, so single-map projects
   render exactly as before; venueMap.more adds maps that visitors swipe through.
   bindMapCarousels must stay self-contained: the exporter inlines it via toString(). */
export function venueMapList(map){
  const first=String(map?.image||'').trim();
  const rest=(Array.isArray(map?.more)?map.more:[]).filter(x=>String(x?.image||'').trim());
  return [...(first?[{image:first,title:String(map?.imageTitle||'')}]:[]),...rest.map(x=>({image:String(x.image),title:String(x.title||'')}))];
}

export function mapCarouselMarkup(maps,esc){
  const slides=maps.map((m,i)=>'<figure class="map-slide" data-map-slide="'+i+'"><button class="map-image-view" type="button" data-product-lightbox="'+esc(m.image)+'" aria-label="查看场地图大图"><img src="'+esc(m.image)+'" alt="'+esc(m.title||'场地图 '+(i+1))+'"></button>'+(m.title?'<figcaption>'+esc(m.title)+'</figcaption>':'')+'</figure>').join('');
  return '<div class="map-carousel" data-map-carousel><div class="map-track" data-map-track>'+slides+'</div>'+
    '<div class="map-carousel-controls"><button type="button" data-map-step="-1" aria-label="上一张场地图">‹</button><span data-map-count>1 / '+maps.length+'</span><button type="button" data-map-step="1" aria-label="下一张场地图">›</button></div></div>';
}

export function bindMapCarousels(root){
  const cleanups=[];
  (root||document).querySelectorAll('[data-map-carousel]').forEach(carousel=>{
    if(carousel.dataset.mapBound==='1')return;
    carousel.dataset.mapBound='1';
    const track=carousel.querySelector('[data-map-track]'),count=carousel.querySelector('[data-map-count]');
    const total=track.children.length,current=()=>Math.round(track.scrollLeft/Math.max(1,track.clientWidth));
    const paint=()=>{if(count)count.textContent=(Math.min(total-1,current())+1)+' / '+total};
    carousel.querySelectorAll('[data-map-step]').forEach(button=>{
      const onStep=e=>{
      e.preventDefault();e.stopPropagation();
      const next=(current()+Number(button.dataset.mapStep)+total)%total;
      track.scrollTo({left:next*track.clientWidth,behavior:'smooth'});
      };
      button.addEventListener('click',onStep);
      cleanups.push(()=>button.removeEventListener('click',onStep));
    });
    const onScroll=()=>requestAnimationFrame(paint);
    track.addEventListener('scroll',onScroll,{passive:true});
    cleanups.push(()=>{track.removeEventListener('scroll',onScroll);carousel.dataset.mapBound=''});
    paint();
  });
  return ()=>{for(const off of cleanups.splice(0))off()};
}

export {mapCarouselStyle} from './runtime-style/generated/cascade-defaults.js';

import {patchFieldCommand,replaceStateCommand} from '../../shared/project-commands.js';
import {bannerInspectorHtml, trafficInspectorHtml} from './page-html.js';

export function createBannerInspector({$, getState, setInspector, inspector, esc, checkpoint, setDeep, save, send}) {
  function open() {
    setInspector('横幅', '首页横幅', bannerInspectorHtml(getState(), esc));
    inspector.querySelectorAll('[data-banner-image]').forEach((btn) => btn.addEventListener('click', () => {
      const input = $('#imageInput');
      input.dataset.path = btn.dataset.bannerImage;
      input.click();
    }));
    inspector.querySelectorAll('[data-banner-remove]').forEach((btn) => btn.addEventListener('click', () => {
      checkpoint();
      setDeep(btn.dataset.bannerRemove, '');
      save();
      send(replaceStateCommand(getState()));
      open();
    }));
    inspector.querySelector('[data-restore-mobile-hero]')?.addEventListener('click',()=>{
      if(!String(getState().mobileHeroImage||'').trim())return;
      checkpoint();
      setDeep('mobileHeroImage','');
      save();
      send(replaceStateCommand(getState()));
      open();
    });
    requestAnimationFrame(()=>inspector.querySelector('[data-banner-image],[data-banner-remove]')?.focus({preventScroll:true}));
  }
  return {open};
}

export function createTrafficInspector({$, getState, setInspector, inspector, esc, checkpoint, save, send}) {
  function open() {
    setInspector('交通到达', '交通路线图与导航', trafficInspectorHtml(getState(), esc));
    inspector.querySelector('[data-traffic-image]')?.addEventListener('click', () => {
      const input = $('#imageInput');
      input.dataset.path = 'venueMap.transitImage';
      input.click();
    });
    inspector.querySelector('[data-traffic-image-remove]')?.addEventListener('click', () => {
      checkpoint();
      getState().venueMap.transitImage = '';
      save();
      send(patchFieldCommand('venueMap.transitImage',''));
      open();
    });
    const nav = $('#trafficNavInput');
    let navTimer = null, navStarted = false;
    const commitNav = () => {
      clearTimeout(navTimer);
      navTimer = null;
      if (!nav) return;
      const value = String(nav.value || '').trim();
      if (nav.value !== value) nav.value = value;
      getState().navigationUrl = value;
      save();
      send(replaceStateCommand(getState()));
      navStarted = false;
    };
    nav?.addEventListener('input', () => {
      if (!navStarted) { checkpoint(); navStarted = true; }
      clearTimeout(navTimer);
      navTimer = setTimeout(commitNav, 250);
    });
    nav?.addEventListener('blur', commitNav);
    const text = $('#trafficTransitText');
    let textTimer = null, textStarted = false;
    const commitText = () => {
      clearTimeout(textTimer);
      textTimer = null;
      if (!text) return;
      const value = String(text.value || '').replace(/\r\n/g, '\n');
      getState().venueMap.transitText = value;
      save();
      send(replaceStateCommand(getState()));
      textStarted = false;
    };
    text?.addEventListener('input', () => {
      if (!textStarted) { checkpoint(); textStarted = true; }
      clearTimeout(textTimer);
      textTimer = setTimeout(commitText, 250);
    });
    text?.addEventListener('blur', commitText);
  }
  return {open};
}

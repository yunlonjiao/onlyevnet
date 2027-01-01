import {patchFieldCommand,replaceStateCommand} from '../../shared/project-commands.js';
import {setEventStatusAuto,setEventStatusManual,setPaletteColor,clearPaletteColor} from '../../shared/project-business-commands.js';
import {heroTitleInspectorHtml} from './hero-title-html.js';
import {lifecycleInspectorHtml} from './lifecycle-html.js';
import {addressInspectorHtml} from './address-html.js';
import {ticketSettingsInspectorHtml} from './ticket-html.js';
import {PALETTE_DEFAULTS} from '../studio-palettes.js';
import {hasCustomHeroTitle} from '../../shared/hero-title-lines.js';

export function createSimpleInspectors({
  $, getState, getTemplate, setInspector, inspector, esc,
  bindInspectorStateInput, checkpoint, setDeep, save, send, toast, projectStore
}) {
  function bindHeroTitleReset(rerender){
    inspector.querySelector('[data-reset-hero-title]')?.addEventListener('click',()=>{
      if(!hasCustomHeroTitle(getState()))return;
      checkpoint();
      if(getTemplate()?.editor?.heroTitleMode==='three-line'){
        setDeep('heroTitle1','');setDeep('heroTitle2','');setDeep('heroTitle3','');
      }else setDeep('heroTitle','');
      save();
      send(replaceStateCommand(getState()));
      rerender();
    });
  }
  function hero() {
    const state = getState();
    const focusOnOpen=document.activeElement?.tagName!=='IFRAME';
    const view = heroTitleInspectorHtml(state, esc, getTemplate());
    setInspector('主视觉', view.title, view.html);
    inspector.querySelectorAll('[data-sync-path]').forEach((input) => bindInspectorStateInput(input, input.dataset.syncPath, {clean: input.type !== 'color'}));
    inspector.querySelectorAll('[data-hero-image]').forEach((btn) => btn.addEventListener('click', () => {
      $('#imageInput').dataset.path = btn.dataset.heroImage;
      $('#imageInput').click();
    }));
    inspector.querySelectorAll('[data-hero-image-remove]').forEach((btn) => btn.addEventListener('click', () => {
      checkpoint();
      setDeep(btn.dataset.heroImageRemove, '');
      save();
      send(patchFieldCommand(btn.dataset.heroImageRemove,''));
      hero();
    }));
    inspector.querySelector('[data-restore-mobile-hero]')?.addEventListener('click',()=>{
      if(!String(getState().mobileHeroImage||'').trim())return;
      checkpoint();
      setDeep('mobileHeroImage','');
      save();
      send(replaceStateCommand(getState()));
      hero();
    });
    bindHeroTitleReset(hero);
    const firstTitle=inspector.querySelector('[data-sync-path="heroTitle1"]')||inspector.querySelector('[data-sync-path="heroTitle"]')||inspector.querySelector('[data-sync-path="eventName"]');
    if(focusOnOpen)firstTitle?.focus({preventScroll:true});
  }

  function lifecycle() {
    const state = getState();
    setInspector('活动状态', '生命周期', lifecycleInspectorHtml(state, esc));
    inspector.querySelector('[data-event-status-mode="auto"]')?.addEventListener('click', () => {
      checkpoint();
      projectStore.update(setEventStatusAuto, {structural: false});
      lifecycle();
    });
    inspector.querySelectorAll('[data-event-status]').forEach((btn) => btn.addEventListener('click', () => {
      checkpoint();
      projectStore.update(next => setEventStatusManual(next,btn.dataset.eventStatus), {structural: false});
      lifecycle();
    }));
  }

  function address() {
    const state = getState();
    const template=getTemplate();
    setInspector('基础信息', '活动名称、时间与场馆', addressInspectorHtml(state, esc, template));
    const tplId = getTemplate()?.id || '';
    const num = (tplId.match(/^0\d/) || [])[0];
    if (num && PALETTE_DEFAULTS[num]) {
      const fallback = PALETTE_DEFAULTS[num] || '#ff5f91';
      const current = state.paletteColor || fallback;
      const box = document.createElement('label');
      box.className = 'oe-inspector-row palette-field';
      box.innerHTML = '<span>配色方案</span><div class="palette-picker">' +
        '<input type="color" data-palette-color value="' + current + '" aria-label="选择配色颜色">' +
        '<b data-palette-value>' + (state.paletteColor || '原色') + '</b>' +
        '<button type="button" data-palette-reset aria-label="重置配色方案" title="重置配色方案">重置</button></div>';
      const body = inspector.querySelector('.inspector-body') || inspector;
      const note = body.querySelector(':scope > .inspector-note');
      if (note) body.insertBefore(box, note); else body.appendChild(box);
      const input = inspector.querySelector('[data-palette-color]');
      const value = inspector.querySelector('[data-palette-value]');
      const reset = inspector.querySelector('[data-palette-reset]');
      input?.addEventListener('change', () => {
        checkpoint();
        projectStore.update(next => setPaletteColor(next,input.value), {structural: false});
        value.textContent = input.value;
      });
      reset?.addEventListener('click', () => {
        checkpoint();
        projectStore.update(clearPaletteColor, {structural: false});
        if (input) input.value = fallback;
        value.textContent = '原色';
      });
    }
    const threeLine=template?.editor?.heroTitleMode==='three-line';
    const hasHeroTitle=true;
    const titlePaths=['eventName',...(threeLine?['heroTitle1','heroTitle2','heroTitle3']:(hasHeroTitle?['heroTitle']:[])),'projectName','brandName'];
    for (const path of [...titlePaths,'eventStartDateTime', 'eventEndDateTime', 'date', 'location', 'edition', 'navigationUrl']) {
      bindInspectorStateInput(inspector.querySelector('[data-sync-path="' + path + '"]'), path, {clean: true});
    }
    bindHeroTitleReset(address);
    $('#testNavigation').onclick = () => {
      const url = String(state.navigationUrl || '').trim();
      if (url.startsWith('https://') || url.startsWith('http://')) window.open(url, '_blank', 'noopener');
      else toast('请填写有效的 http/https 链接');
    };
  }

  function ticket() {
    const state = getState();
    setInspector('票务', '购票平台', ticketSettingsInspectorHtml(state, esc));
    bindInspectorStateInput($('#ticketLinkLabelInput'), 'ticketLinkLabel', {clean: true});
    bindInspectorStateInput($('#ticketUrlInput'), 'ticketUrl', {clean: true});
    $('#testTicketUrl').onclick = () => {
      const url = String(state.ticketUrl || '').trim();
      if (/^https?:\/\//i.test(url)) window.open(url, '_blank', 'noopener');
      else toast('请填写有效的 http/https 链接');
    };
  }

  return {hero, lifecycle, address, ticket};
}

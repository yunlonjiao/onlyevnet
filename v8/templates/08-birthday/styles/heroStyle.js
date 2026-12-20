/* 08 heroStyle styles. */
export const heroStyle=`
.bd-site .hero{background:none;padding:30px 0 36px;overflow:visible}
.bd-site .hero:before,.bd-site .hero:after{display:none}
.bd-site .hero-grid{position:relative;display:block;max-width:1120px;margin:0 auto;min-height:460px;border-radius:36px;overflow:hidden;background:var(--bd-accent)}
.bd-site .hero-grid:before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(circle,#ffffff44 3px,transparent 3.4px) 0 0/46px 46px}
.bd-site .hero-art{position:absolute;inset:0 0 0 27%;width:auto;max-width:none;height:auto!important;aspect-ratio:auto!important;margin:0;transform:none;min-height:0!important}
.bd-site .hero-art:before,.bd-site .hero-art:after{display:none}
.bd-site .kv{border-radius:0;box-shadow:none;inset:0;clip-path:ellipse(100% 100% at 100% 50%)}
.bd-site .hero-copy{position:relative;z-index:2;max-width:500px;padding:64px 48px}
@media(max-width:820px){.bd-site .hero-grid{min-height:0}.bd-site .hero-art{position:relative;inset:auto;width:100%;max-width:none;aspect-ratio:16/10!important;order:-1}.bd-site .kv{clip-path:none}.bd-site .hero-copy{padding:28px 22px 34px;max-width:none}}
`;
/* Sanrio / animate cafe birthday pages: arched header, round picture on the arch, pill buttons, dotted dividers, page-top bump */

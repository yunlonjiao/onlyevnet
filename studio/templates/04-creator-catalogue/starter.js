import {configureStarter as configureMarket} from '../03-creator-market/starter.js';

// Same creator-fair starter content as 03; only the presentation differs.
export function configureStarter(d) {
  const base=structuredClone(d);
  configureMarket(base);
  for(const key of ['tagline','modules','tickets','booths','venueMap','updates','socialLinks','featuredActivities'])d[key]=base[key];
  d.tagline='翻开电子场刊，找到你想去的每一个社团。';
  d.modules={...(d.modules||{}),explore:false};
  delete d.guests;delete d.participation;delete d.schedule;
}

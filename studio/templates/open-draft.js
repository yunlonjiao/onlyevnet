import {migrateCreatorMarketState} from './creator-market-migration.js';

const migrations=new Map([
  ['03-creator-market',migrateCreatorMarketState],
  ['04-creator-catalogue',migrateCreatorMarketState]
]);

export function openTemplateDraft(template,saved){
  const defaults=structuredClone(template.defaults);
  const migrate=migrations.get(template.id);
  // Legacy descriptions are identified by the absence of a tagline.
  return {...defaults,...(migrate?migrate(saved,defaults):saved)};
}

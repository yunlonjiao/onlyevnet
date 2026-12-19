import {template03} from './03-school-festival.js';
import {template04} from './04-museum-editorial.js';
import {template06} from './06-expo-catalogue.js';
import {template07} from './07-immersive-character.js';

// Keep the original identity and storage key when reopening a saved layout.
export const historicalTemplates = new Map(
  [template03,template04,template06,template07].map(template=>[template.id,template])
);

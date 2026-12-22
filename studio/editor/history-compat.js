// 20A: the single import boundary for legacy project compatibility. Boot code
// consumes this facade so old-format migrations stay separate from new-domain
// controllers and can be audited without scanning the whole editor.
import {openTemplateDraft} from '../templates/open-draft.js';
import {normalizeTemplateState} from './studio-startup-state.js';
import {migrateDeviceImageTwins} from './studio-image-variants.js';
import {migrateProjectState,migrateDemoEventName} from './studio-state-migration.js';

export {openTemplateDraft,normalizeTemplateState,migrateDeviceImageTwins,migrateProjectState,migrateDemoEventName};

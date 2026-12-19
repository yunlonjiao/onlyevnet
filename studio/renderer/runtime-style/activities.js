import {activitiesOverviewChunk} from './activities-overview.js';
import {activitiesProgramChunk} from './activities-program.js';
import {activitiesDetailChunk} from './activities-detail.js';
import {activitiesConsolidatedChunk} from './activities-consolidated.js';
// Live posters, band pages and birthday events use the full activity layout.
const liveActivityStyle=`
#activities .activity-setlist ol{margin-top:7px}
@media(max-width:760px){#activities .timetable-time strong{grid-column:auto}}
`;
export const sharedActivitiesChunk=activitiesOverviewChunk+activitiesProgramChunk+activitiesDetailChunk+activitiesConsolidatedChunk;
export const activitiesChunk=sharedActivitiesChunk+liveActivityStyle;

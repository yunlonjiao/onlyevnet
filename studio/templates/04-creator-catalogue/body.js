import {head, pageHead} from '../shared/navigation.js';
import {loader} from './entry.js';
/* 04 creator-catalogue body helpers and markup. */


export const previewBody=`<div class="cc-site">${loader}

<main id="top">
<section class="cc-catalogue oe-home-only" id="catalogue" aria-label="电子场刊"><span id="map-home" aria-hidden="true"></span><div class="wrap"><div data-oe-mount="catalogue-book"></div></div></section>
<section class="cc-stash" id="tickets" hidden aria-hidden="true"><div class="ticket-grid"></div><div class="ticket-actions"></div></section>


</main>

</div>`;


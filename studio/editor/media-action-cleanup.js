/**
 * Keep only the media controls that can remove or replace an image.
 * Shared by the inspector shell and the share dialog so both surfaces
 * cannot drift into two different allow-lists.
 */
const KEEP_MEDIA_ACTION='[data-remove-media],[data-hero-image-remove],[data-custom-item-image-remove],[data-cover-kv-remove],[data-kv-image-remove],[data-optional-image-remove],[data-banner-remove],[data-traffic-image-remove],[data-direct-product-remove-image],[data-seo-image-remove],[data-more-map-remove],.item-media-remove,.media-action-replace,#replaceImage';

export function stripMediaActions(root){
  if(!root)return;
  root.querySelectorAll('.item-media-row:has(img)').forEach(row=>{
    row.querySelectorAll('button,a').forEach(el=>{
      if(!el.matches(KEEP_MEDIA_ACTION))el.remove();
      else if(!el.matches('.media-action-replace'))el.classList.add('media-action-remove');
    });
  });
}

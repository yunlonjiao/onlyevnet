import test from 'node:test';
import assert from 'node:assert/strict';
import {IMAGE_USES,productCardImage,lightboxImage,imageForUse,imageWidthForViewport} from '../../studio/shared/image-use-contract.js';
import {pruneVisitorObjectState} from '../../studio/shared/visitor-object-contracts.js';

test('image use contract keeps originals for lightbox/backup and uses a derivative only for cards',()=>{
  const product={image:'https://cdn.test/original.png',imageThumb:'https://cdn.test/w400.webp'};
  assert.equal(IMAGE_USES['product-card'].kind,'derived');
  assert.deepEqual(IMAGE_USES['product-card'].widths,[400,480,800]);
  assert.equal(IMAGE_USES['product-card'].fallback,'original');
  assert.equal(IMAGE_USES.lightbox.kind,'original');
  assert.equal(IMAGE_USES['project-backup'].kind,'original');
  assert.equal(productCardImage(product),product.imageThumb);
  assert.equal(lightboxImage(product),product.image);
  assert.equal(imageForUse('product-card',product),product.imageThumb);
  assert.equal(imageForUse('lightbox',product),product.image);
  assert.equal(imageForUse('project-backup',product),product.image);
  assert.equal(imageWidthForViewport('product-card',154,2),400);
  assert.equal(imageWidthForViewport('product-card',204,1),400);
  assert.equal(imageWidthForViewport('product-card',204,2),480);
  assert.equal(imageWidthForViewport('product-card',204,3),800);
  assert.equal(imageWidthForViewport('lightbox',204,3),null);
  assert.equal(imageWidthForViewport('project-backup',204,3),null);
});

test('image card and visitor snapshot fall back to an existing original for legacy projects',()=>{
  const legacy={id:'p1',name:'旧制品',image:'https://cdn.test/original.png'};
  assert.equal(productCardImage(legacy),legacy.image);
  assert.equal(lightboxImage(legacy),legacy.image);
  assert.equal(productCardImage({imageThumb:'https://cdn.test/w400.webp'}),'https://cdn.test/w400.webp');
  assert.equal(productCardImage({}), '');
  const snapshot=pruneVisitorObjectState({booths:[{id:'b1',name:'摊',products:[{...legacy,imageThumb:'https://cdn.test/w400.webp',privateField:'drop'}]}]});
  assert.deepEqual(snapshot.booths[0].products[0],{...legacy,imageThumb:'https://cdn.test/w400.webp'});
});

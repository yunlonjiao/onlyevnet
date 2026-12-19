import test from 'node:test';
import assert from 'node:assert/strict';
import {heroCarouselItems} from '../../studio/renderer/hero-carousel.js';
import {catalogueBookData} from '../../studio/renderer/catalogue-book.js';

test('03 hero carousel falls back to the mobile-only hero image', () => {
  const items = heroCarouselItems({mobileHeroImage: 'mobile.webp'});
  assert.equal(items[0]?.src, 'mobile.webp');
});

test('catalogue cover falls back to the mobile-only hero image', () => {
  const data = catalogueBookData({mobileHeroImage: 'mobile.webp'});
  assert.equal(data.cover, 'mobile.webp');
});

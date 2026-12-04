export function createCollectionMediaActions({
  getState,
  checkpoint,
  commit,
  uid,
  getItemMutations,
  openProduct,
  openBoothProducts,
  getImageInspectorUi,
  openHeroTitleInspector,
  isTitleInspectorPath,
  inspector,
  $,
  setDeep,
  cleanupDeletedReferencesIn,
  escapeHtml,
  guideLabelText,
  customPageKey,
  guestPlatformName,
  collectionArrayFor,
  collectionPathFor,
  extraInspectorHtml
}) {
  function collectionArray(collection) {
    return collectionArrayFor(collection, getState());
  }

  function collectionPath(collection, index, key) {
    return collectionPathFor(collection, index, key);
  }

  function extraInspector(collection, index, item) {
    return extraInspectorHtml(collection, index, item, getState(), {
      esc: escapeHtml,
      guideLabelText,
      customPageKey,
      guestPlatformName
    });
  }

  function moveBoothProduct(boothIndex, productIndex, dir) {
    const booth = getState().booths?.[boothIndex];
    const products = booth?.products || [];
    const next = productIndex + Number(dir || 0);
    if (!booth || productIndex < 0 || next < 0 || next >= products.length || productIndex === next) return;
    checkpoint();
    [products[productIndex], products[next]] = [products[next], products[productIndex]];
    commit();
    openBoothProducts(boothIndex);
  }

  function addBoothProduct(boothIndex) {
    const booth = getState().booths?.[boothIndex];
    if (!booth) return;
    checkpoint();
    booth.products ??= [];
    booth.products.push({id: uid('p'), name: '新制品', tag: '', price: '', note: '', image: ''});
    const productIndex = booth.products.length - 1;
    commit();
    openProduct(boothIndex, productIndex);
  }

  function clearExploreItemRef(itemType, itemId) {
    (getState().venueMap?.links || []).forEach(link => {
      if (link.itemType === itemType && String(link.itemId || '') === String(itemId || '')) {
        link.itemType = 'page';
        link.itemId = '';
      }
    });
  }

  function cleanupDeletedReferences(collection, item) {
    cleanupDeletedReferencesIn(getState(), collection, item, clearExploreItemRef);
  }

  function mutateItem(collection, index, op) {
    return getItemMutations()(collection, index, op);
  }

  function moreMapsMarkup() {
    const more = getState().venueMap?.more || [];
    return '<div class="item-media more-maps-editor"><span>更多场地地图（多张时游客可左右滑动）</span>' +
      more.map((map, index) => '<div class="more-map-row" data-more-map="' + index + '">' +
        (map.image ? '<img src="' + escapeHtml(map.image) + '" alt="">' : '') +
        '<div class="more-map-body"><input data-more-map-title="' + index + '" value="' + escapeHtml(map.title || '') + '" placeholder="名称，例如 二层 / B 馆" aria-label="场地地图名称">' +
        '<div class="more-map-actions">' + (map.image ? '' : '<button type="button" class="more-map-upload" data-more-map-replace="' + index + '">+ 上传</button>') +
        '<button type="button" class="ghost danger" data-more-map-remove="' + index + '">移除</button></div></div></div>').join('') +
      '<button type="button" class="ghost" id="addMoreMap">+ 添加一张场地地图</button></div>';
  }

  function openImageInspector(path) {
    if (isTitleInspectorPath(path)) {
      openHeroTitleInspector();
      return;
    }
    getImageInspectorUi().open(path);
  }

  function bindMoreMaps() {
    const pick = index => {
      $('#imageInput').dataset.path = 'venueMap.more.' + index + '.image';
      $('#imageInput').click();
    };
    const refresh = () => openImageInspector('venueMap.image');
    inspector.querySelectorAll('[data-more-map-replace]').forEach(button => button.addEventListener('click', () => pick(Number(button.dataset.moreMapReplace))));
    inspector.querySelectorAll('[data-more-map-remove]').forEach(button => button.addEventListener('click', () => {
      checkpoint();
      getState().venueMap.more.splice(Number(button.dataset.moreMapRemove), 1);
      commit({structural: false});
      refresh();
    }));
    inspector.querySelectorAll('[data-more-map-title]').forEach(input => input.addEventListener('change', () => {
      checkpoint();
      setDeep('venueMap.more.' + input.dataset.moreMapTitle + '.title', input.value);
    }));
    $('#addMoreMap')?.addEventListener('click', () => {
      checkpoint();
      getState().venueMap.more ??= [];
      getState().venueMap.more.push({id: uid('map'), title: '', image: ''});
      commit({structural: false});
      openImageInspector('venueMap.image');
      pick(getState().venueMap.more.length - 1);
    });
  }

  return {
    collectionArray,
    collectionPath,
    extraInspector,
    moveBoothProduct,
    addBoothProduct,
    cleanupDeletedReferences,
    mutateItem,
    moreMapsMarkup,
    bindMoreMaps,
    openImageInspector
  };
}

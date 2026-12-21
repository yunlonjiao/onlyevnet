import {editorContractFor} from './studio-template-editor.js';
export function createItemMutations({
  getState, collectionArray, checkpoint, cleanupDeletedReferences, projectStore,
  openCollectionManager, openItemInspector, showInspectorEmpty, uid, syncModuleControls, toast
}) {
  return function mutateItem(collection, index, op) {
    const state = getState();
    const arr = collectionArray(collection);
    if (!Array.isArray(arr)) return;
    if (op === 'add' && collection === 'updates' && arr.length >= (editorContractFor(state.templateId).updatesLimit ?? Infinity)) {
      toast?.('首页重要更新最多 3 条');
      return;
    }
    checkpoint();
    let nextIndex = index;
    let empty = false;
    projectStore.update((next) => {
      const list = collectionArray(collection);
      if (op === 'up' && nextIndex > 0) { [list[nextIndex - 1], list[nextIndex]] = [list[nextIndex], list[nextIndex - 1]]; nextIndex--; }
      if (op === 'down' && nextIndex < list.length - 1) { [list[nextIndex + 1], list[nextIndex]] = [list[nextIndex], list[nextIndex + 1]]; nextIndex++; }
      if (op === 'delete' && list.length) {
        const removed = list[nextIndex];
        cleanupDeletedReferences(collection, removed);
        list.splice(nextIndex, 1);
        if (!list.length) { empty = true; return; }
        nextIndex = Math.max(0, nextIndex - 1);
      }
      if (op === 'add') {
        const fresh = collection === 'ribbonItems' ? {id: uid('rb'), text: '新滚动公告'} :
          collection === 'explore' ? {id: uid('ml'), label: '新探索入口', target: 'activities', itemType: 'page', itemId: ''} :
          collection === 'tickets' ? {id: uid('t'), name: '新票种', price: '¥0', gift: '', note: '', image: ''} :
          collection === 'guide' ? {id: uid('gd'), preset: 'custom', title: '新指南内容', label: 'GUIDE', text: ''} :
          collection === 'guests' ? {id: uid('g'), guestType: 'person', name: '新嘉宾', role: 'GUEST', works: '', intro: '', image: '', socialLinks: []} :
          collection === 'booths' ? {id: uid('b'), no: '', name: '新摊位', logo: '', type: '', intro: '', products: [{id: uid('p'), name: '新制品', tag: '', price: '', note: '', image: ''}]} :
          collection === 'updates' ? {id: uid('u'), date: '', title: '新更新', target: 'top'} :
          collection === 'participation' ? {id: uid('pa'), preset: 'custom', activityType: 'general', title: '新活动', text: '', detail: '', participationMode: '自由参加', requirements: '', rules: '', signingRules: '', activityLocation: '', availabilityNote: '', setlist: '', image: '', target: 'activities', url: '', guestIds: []} :
          collection === 'socialLinks' ? {id: uid('sl'), kind:'general', label: '新社群入口', note: '', url: '', image: ''} :
          collection === 'sponsors' ? {id: uid('sp'), name: '新赞助商', level: '合作伙伴', url: '', logo: ''} :
          {id: uid('s'), time: '12:00', title: '新活动', stage: 'MAIN STAGE', detail: '', participationId: '', guestIds: [], registrationUrl: ''};
        list.splice(nextIndex + 1, 0, fresh); nextIndex++;
        if (collection === 'sponsors') {
          next.modules = next.modules || {};
          next.modules.sponsors = true;
        }
      }
    });
    if (empty) {
      openCollectionManager(collection);
      showInspectorEmpty();
      return;
    }
    if (collection === 'sponsors' && op === 'add') syncModuleControls();
    openCollectionManager(collection, nextIndex);
    openItemInspector(collection, nextIndex);
  };
}

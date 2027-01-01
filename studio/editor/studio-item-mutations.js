import {editorContractFor} from './studio-template-editor.js';
export function emptyItemFor(collection,uid){
  return collection==='ribbonItems'?{id:uid('rb'),text:''}:
    collection==='explore'?{id:uid('ml'),label:'',target:'activities',itemType:'page',itemId:''}:
    collection==='tickets'?{id:uid('t'),name:'',price:'',gift:'',note:'',image:''}:
    collection==='guide'?{id:uid('gd'),preset:'custom',title:'',label:'',text:''}:
    collection==='guests'?{id:uid('g'),guestType:'person',name:'',role:'',works:'',intro:'',image:'',socialLinks:[]}:
    collection==='booths'?{id:uid('b'),no:'',name:'',logo:'',type:'',intro:'',products:[]}:
    collection==='updates'?{id:uid('u'),date:'',title:'',target:'top'}:
    collection==='participation'?{id:uid('pa'),preset:'custom',activityType:'general',title:'',text:'',detail:'',participationMode:'自由参加',requirements:'',rules:'',signingRules:'',activityLocation:'',availabilityNote:'',setlist:'',image:'',target:'activities',url:'',guestIds:[]}:
    collection==='socialLinks'?{id:uid('sl'),kind:'general',label:'',note:'',url:'',image:''}:
    collection==='sponsors'?{id:uid('sp'),name:'',level:'',url:'',logo:''}:
    {id:uid('s'),day:'',time:'',title:'',stage:'',detail:'',participationId:'',guestIds:[],registrationUrl:''};
}
export function createItemMutations({
  getState, collectionArray, checkpoint, cleanupDeletedReferences, projectStore,
  openCollectionManager, openItemInspector, showInspectorEmpty, uid, syncModuleControls, toast, openNewItemDraft
}) {
  return function mutateItem(collection, index, op, freshOverride) {
    const state = getState();
    const arr = collectionArray(collection);
    if (!Array.isArray(arr)) return;
    if (op === 'add' && collection === 'updates' && arr.length >= (editorContractFor(state.templateId).updatesLimit ?? Infinity)) {
      toast?.('首页重要更新最多 3 条');
      return;
    }
    if(op==='add'&&!freshOverride&&openNewItemDraft){
      Promise.resolve(openNewItemDraft(collection)).then(draft=>{
        if(!draft){openCollectionManager(collection,index);return;}
        const fresh=emptyItemFor(collection,uid);
        fresh[draft.field]=draft.value;
        mutateItem(collection,index,'add',fresh);
      });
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
        const fresh = freshOverride || emptyItemFor(collection,uid);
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

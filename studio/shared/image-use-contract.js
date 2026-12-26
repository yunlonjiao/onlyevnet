// Image-use contract for the next image pipeline. These are planning and
// fallback rules, not an upload policy: existing originals stay untouched and
// missing derivatives always fall back to the original URL.
export const IMAGE_USES=Object.freeze({
  'product-card':Object.freeze({kind:'derived',widths:[400,480,800],source:'original',fallback:'original',preserveAspect:true,usage:'制品目录卡片缩略图；实测桌面DPR2用480足够，400用于移动/DPR1，800仅高DPR；不用于阅读细小文字'}),
  'booth-logo':Object.freeze({kind:'derived',widths:[96,192],source:'original',fallback:'original',preserveAspect:true,usage:'摊位标识；按显示尺寸和设备像素比选择'}),
  'product-detail':Object.freeze({kind:'medium-preview',widths:[800,1200],source:'original',fallback:'original',preserveAspect:true,usage:'详情弹窗中等预览，正式中图生成后再接入'}),
  'lightbox':Object.freeze({kind:'original',widths:[],source:'original',fallback:'none',preserveAspect:true,usage:'高清灯箱必须使用原图，禁止降级到缩略图'}),
  'project-backup':Object.freeze({kind:'original',widths:[],source:'original',fallback:'none',preserveAspect:true,usage:'项目/离线归档保留原始二进制'}),
  'hero':Object.freeze({kind:'template-owned',widths:[],source:'original',fallback:'original',preserveAspect:false,usage:'模板既有主视觉尺寸策略，不使用制品缩略图'}),
  'venue-map':Object.freeze({kind:'template-owned',widths:[],source:'original',fallback:'original',preserveAspect:true,usage:'场地图保留高清查看；画册自有比例策略不变'})
});

export function productCardImage(product){
  const original=String(product?.image||'');
  const thumb=String(product?.imageThumb||'');
  return thumb||original;
}

export function lightboxImage(item){
  return String(item?.image||'');
}

export function imageForUse(purpose,item){
  if(purpose==='product-card')return productCardImage(item);
  return String(item?.image||'');
}

// Choose from the purpose's candidate widths using the actual CSS display
// width and the visitor's device pixel ratio. Originals never get resized by
// this helper; non-derived uses return null and keep their source URL.
export function imageWidthForViewport(purpose,cssWidth,dpr=1){
  const use=IMAGE_USES[purpose];
  if(!use||use.kind!=='derived'&&use.kind!=='medium-preview')return null;
  const needed=Math.ceil(Number(cssWidth)*Number(dpr));
  return use.widths.find(width=>width>=needed)||use.widths[use.widths.length-1];
}

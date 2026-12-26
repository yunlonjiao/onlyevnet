// Round66H: local byte/object arithmetic from generated fixtures, the
// content-addressed dedupe prototype and corrected card/lightbox measurements.
// This is not a Cloudflare invoice and assumes no CDN/browser cache hits.
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {imageDigest,planImageDedupe} from '../../experiments/media/dedupe-prototype.js';
const base=path.resolve('test-results');
const manifests=[path.join(base,'image-variants/manifest.json'),path.join(base,'image-quality-variants/manifest.json')];
const sets=manifests.map(file=>{const m=JSON.parse(readFileSync(file,'utf8'));return{name:path.basename(path.dirname(file)),assets:m.assets.length,originalBytes:m.assets.reduce((s,a)=>s+a.originalBytes,0),variantBytes:m.assets.reduce((s,a)=>s+a.variants.reduce((x,v)=>x+v.bytes,0),0)}});
for(const set of sets)set.overheadPercent=Math.round(set.variantBytes/set.originalBytes*10000)/100;
const fixture=JSON.parse(readFileSync(path.join(base,'image-variants/manifest.json'),'utf8'));
const bytesById=new Map(fixture.assets.map(a=>[a.id,readFileSync(path.join(base,'image-fixtures',a.original))]));
const hashes={};for(const [id,bytes] of bytesById)hashes[id]=await imageDigest(bytes);
const entries=Array.from({length:10000},(_,i)=>{const id=fixture.assets[i%fixture.assets.length].id;return{id:'p'+i,bytes:bytesById.get(id),hash:hashes[id],ext:'jpg'}});
const plan=await planImageDedupe(entries,{projectId:'round66-dedupe'});
const variantByHash=new Map(fixture.assets.map(a=>[hashes[a.id],a.variants[0]?.bytes||0]));
const uniqueBytes=plan.assets.reduce((s,a)=>s+a.bytes,0),variantBytes=plan.assets.reduce((s,a)=>s+(variantByHash.get(a.hash)||0),0);
const probe=JSON.parse(readFileSync('tools/image-loading-probe.json','utf8'));
const first=probe.rows.filter(r=>r.tag==='first-page');
const trafficSizes=['800x800','1200x1600','2000x3000','3000x2000'].map(size=>{const original=first.find(r=>r.size===size&&r.mode==='original'),variants=first.find(r=>r.size===size&&r.mode==='variants');return{size,originalCardBytes:original.cardDownloadBytes,variantCardBytes:variants.cardDownloadBytes,savedPercent:Math.round((1-variants.cardDownloadBytes/original.cardDownloadBytes)*1000)/10,originalLightboxBytes:original.lightboxDownloadBytes,variantLightboxBytes:variants.lightboxDownloadBytes,lightboxSame:original.lightboxDownloadBytes===variants.lightboxDownloadBytes,originalLightboxWidth:original.lightbox.width,variantLightboxWidth:variants.lightbox.width}});
const totalOriginalTraffic=trafficSizes.reduce((s,r)=>s+r.originalCardBytes,0),totalVariantTraffic=trafficSizes.reduce((s,r)=>s+r.variantCardBytes,0);
const measuredImages=first.filter(r=>r.mode==='original').reduce((s,r)=>s+r.card.count,0),referenceScale=10000/measuredImages;
const report={generatedBy:'quality/scripts/measure-image-storage-costs.mjs',scope:'Local file-size arithmetic only; not R2 pricing/billing, no cache-hit assumption, synthetic fixtures',sets,
  dedupe:{references:plan.deduped.references,uniqueContent:plan.assets.length,naiveObjects:plan.naive.objects,naiveBytes:plan.naive.bytes,dedupedObjects:plan.assets.length,dedupedOriginalBytes:uniqueBytes,dedupedVariantBytes:variantBytes,dedupedBytesIncludingVariants:uniqueBytes+variantBytes,savedObjects:plan.saved.objects,savedBytes:plan.naive.bytes-(uniqueBytes+variantBytes)},
  traffic:{measured20CardTotalOriginal:totalOriginalTraffic,measured20CardTotalVariant:totalVariantTraffic,cardByteReductionPercent:Math.round((1-totalVariantTraffic/totalOriginalTraffic)*1000)/10,perSize:trafficSizes,projection:'Multiply by directory-page views only if every page is unique and caches are cold; lightbox opens are additional original-byte traffic.'},
  tenThousandUniqueReferences:{originalOnly:{objects:10000,bytes:sets[0].originalBytes*2500},originalPlusVariant:{objects:20000,bytes:sets[0].originalBytes*2500+sets[0].variantBytes*2500,storageOverheadPercent:sets[0].overheadPercent},cardTrafficCold:{referenceCount:10000,measuredImagesIncluded:measuredImages,scale:referenceScale,originalOnly:Math.round(totalOriginalTraffic*referenceScale),variant:Math.round(totalVariantTraffic*referenceScale)}}};
writeFileSync('tools/image-storage-cost-probe.json',JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify(report,null,2));

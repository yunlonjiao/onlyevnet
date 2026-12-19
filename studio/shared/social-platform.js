export function socialPlatformHost(url){
  const raw=String(url||'').trim();if(!raw)return '';
  try{return new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw).hostname.toLowerCase().replace(/^www\./,'')}catch{return ''}
}

export function socialPlatformMeta(url){
  const host=socialPlatformHost(url);
  if(/(^|\.)bilibili\.com$/.test(host)||host==='b23.tv')return {name:'Bilibili',slug:'bilibili'};
  if(/(^|\.)xiaohongshu\.com$/.test(host)||host==='xhslink.com')return {name:'小红书',slug:'xiaohongshu'};
  if(/(^|\.)douyin\.com$/.test(host)||host==='v.douyin.com')return {name:'抖音',slug:'douyin'};
  if(/(^|\.)weibo\.com$/.test(host)||host==='weibo.cn')return {name:'微博',slug:'sinaweibo'};
  if(host==='x.com'||host==='twitter.com'||host.endsWith('.twitter.com'))return {name:'X / Twitter',slug:'x'};
  if(host==='youtube.com'||host.endsWith('.youtube.com')||host==='youtu.be')return {name:'YouTube',slug:'youtube'};
  if(host==='instagram.com'||host.endsWith('.instagram.com'))return {name:'Instagram',slug:'instagram'};
  if(host==='tiktok.com'||host.endsWith('.tiktok.com'))return {name:'TikTok',slug:'tiktok'};
  if(host==='pixiv.net'||host.endsWith('.pixiv.net'))return {name:'Pixiv',slug:'pixiv'};
  if(host==='lofter.com'||host.endsWith('.lofter.com'))return {name:'LOFTER',slug:'lofter'};
  if(host==='facebook.com'||host.endsWith('.facebook.com'))return {name:'Facebook',slug:'facebook'};
  if(host==='twitch.tv'||host.endsWith('.twitch.tv'))return {name:'Twitch',slug:'twitch'};
  return {name:host||'个人主页',slug:''};
}

export function socialPlatformName(url){return socialPlatformMeta(url).name}

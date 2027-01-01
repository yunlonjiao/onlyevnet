import {convertImageToWebp} from './image-webp.js';
// Shared by the standalone public forms. The Worker validates the bytes again.
export async function uploadPublicFormImage(url,file){
 if(!file)throw new Error('请先选择图片');
 if(file.size>20*1024*1024)throw new Error('图片太大了，请换一张小一点的');
 let upload;
 try{upload=await convertImageToWebp(file,{quality:.86,maxEdge:1600});}
 catch(error){
  if(/could not be decoded|invalid image|decode/i.test(String(error?.message||'')))throw new Error('图片已损坏或无法解码，请换一张图片');
  throw error;
 }
 if(upload.size>5*1024*1024)throw new Error('图片转换后仍超过 5MB，请换一张小一点的图片');
 const body=new FormData();body.append('file',upload,'image.webp');
 const response=await fetch(url,{method:'POST',body}),data=await response.json().catch(()=>({}));
 if(!response.ok||!data.url)throw new Error(data.error||'图片上传失败，请稍后再试');
 return data.url;
}

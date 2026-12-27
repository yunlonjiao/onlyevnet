#!/usr/bin/env node
// Offline at-rest encryption for exported D1/SQL or JSON backups. No keys are written to the file.
import {createCipheriv,createDecipheriv,randomBytes,scryptSync} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const [mode,input,output]=process.argv.slice(2);
if(!['encrypt','decrypt'].includes(mode)||!input||!output){console.error('用法: ONLYEVENT_BACKUP_PASSPHRASE=... node scripts/encrypt-backup.mjs encrypt|decrypt <input> <output>');process.exit(2)}
const pass=process.env.ONLYEVENT_BACKUP_PASSPHRASE;if(!pass||pass.length<12){console.error('需要 ONLYEVENT_BACKUP_PASSPHRASE（至少12字符）；不会写入文件或日志');process.exit(2)}
const magic=Buffer.from('OEBAK1');const data=readFileSync(input);
try{
 if(mode==='encrypt'){
  const salt=randomBytes(16),iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',scryptSync(pass,salt,32),iv);
  const body=Buffer.concat([cipher.update(data),cipher.final()]),tag=cipher.getAuthTag();writeFileSync(output,Buffer.concat([magic,salt,iv,tag,body]),{flag:'wx'});
  console.error('已加密：'+output+'（新文件，不覆盖；密钥未保存）');
 }else{
  if(!data.subarray(0,6).equals(magic)||data.length<50)throw new Error('不是有效加密备份');
  const salt=data.subarray(6,22),iv=data.subarray(22,34),tag=data.subarray(34,50),decrypt=createDecipheriv('aes-256-gcm',scryptSync(pass,salt,32),iv);
  decrypt.setAuthTag(tag);const plain=Buffer.concat([decrypt.update(data.subarray(50)),decrypt.final()]);writeFileSync(output,plain,{flag:'wx'});
  console.error('解密校验通过：'+output+'（新文件，不覆盖）');
 }
}catch(error){console.error('备份 '+mode+' 失败：'+(error.code==='EEXIST'?'输出文件已存在，拒绝覆盖':error.message));process.exit(1)}

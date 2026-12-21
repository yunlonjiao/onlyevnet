/* One Studio entrypoint: every template (01-04) runs on the shared IP ONLY core editor. */
import {applyStudioVersion} from '/studio/version.js';
applyStudioVersion();
try {
  await import('/studio/app.js');
} catch (error) {
  if (error?.message !== '本机草稿读取超时，请刷新重试') throw error;
  document.documentElement.dataset.oeBoot='load-error';
  const message=document.createElement('p');
  message.setAttribute('role','alert');
  message.textContent=error.message;
  const retry=document.createElement('button');
  retry.textContent='重新读取草稿';
  retry.onclick=()=>location.reload();
  document.body.replaceChildren(message,retry);
}

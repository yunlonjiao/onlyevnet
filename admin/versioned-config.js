export function configVersion(snapshot) {
  const version = snapshot?.version || snapshot?.project?.version || snapshot?.project?.updatedAt;
  if (!version) throw new Error('无法获取项目版本，请刷新后重试。');
  return version;
}

// A retry may repeat a request, but must never adopt another editor's revision.
export async function saveWithRetry(saveConfig, request, wait = ms => new Promise(resolve => setTimeout(resolve,ms))) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await saveConfig(request);
    } catch (error) {
      const status = Number(error?.status || 0);
      if (attempt >= 4 || (status && status < 500 && ![408,425,429].includes(status))) throw error;
      await wait(Math.min(2000,300 * 2 ** attempt));
    }
  }
}

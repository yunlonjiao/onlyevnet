/* Platform feedback list for the admin account. */
export function createFeedback({listFeedback, formatTime}) {
  async function render() {
    const box = document.querySelector('#feedbackList');
    if (!box) return;
    box.textContent = '加载中…';
    try {
      const data = await listFeedback();
      const items = Array.isArray(data?.items) ? data.items : [];
      box.textContent = '';
      if (!items.length) {
        const empty = document.createElement('p');
        empty.className = 'auth-message';
        empty.textContent = '还没有反馈。';
        box.append(empty);
        return;
      }
      for (const item of items) {
        const article = document.createElement('article');
        article.className = 'feedback-item';
        const header = document.createElement('header');
        const author = document.createElement('b');
        author.textContent = item.username || '主办方';
        const time = document.createElement('time');
        time.textContent = formatTime(item.created_at);
        header.append(author, time);
        const body = document.createElement('p');
        body.textContent = item.message || '';
        article.append(header, body);
        box.append(article);
      }
    } catch (err) {
      box.textContent = (err && err.message) || '加载失败';
    }
  }

  return {render};
}

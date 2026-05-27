function showMessage(text, type) {
  const el = document.getElementById('writeMessage');
  el.textContent = text;
  el.className = `form-message ${type}`;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.getElementById('writeForm').addEventListener('submit', async e => {
  e.preventDefault();

  const author   = document.getElementById('author').value.trim();
  const category = document.getElementById('category').value;
  const title    = document.getElementById('title').value.trim();
  const tagsRaw  = document.getElementById('tags').value;
  const content  = document.getElementById('content').value.trim();

  if (!author || !category || !title || !content) {
    showMessage('이름, 카테고리, 제목, 내용은 필수입니다.', 'error');
    return;
  }

  const tags = tagsRaw
    ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean).slice(0, 5)
    : [];

  const btn = document.getElementById('submitBtn');
  btn.disabled = true;
  btn.textContent = '게시 중...';

  try {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, category, title, content, tags }),
    });

    if (!res.ok) {
      const { error } = await res.json();
      showMessage(error || '게시에 실패했습니다.', 'error');
      return;
    }

    const post = await res.json();
    showMessage('게시글이 등록되었습니다! 잠시 후 이동합니다.', 'success');
    setTimeout(() => {
      location.href = `/community/post?id=${post.id}`;
    }, 800);
  } catch {
    showMessage('서버 오류가 발생했습니다. 다시 시도해주세요.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '게시하기';
  }
});

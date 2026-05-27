const postId = new URLSearchParams(location.search).get('id');
// localStorage keys for tracking likes per session
const LIKED_POSTS_KEY = 'fh_liked_posts';
const LIKED_COMMENTS_KEY = 'fh_liked_comments';

function getLikedPosts() {
  return JSON.parse(localStorage.getItem(LIKED_POSTS_KEY) || '[]');
}
function getLikedComments() {
  return JSON.parse(localStorage.getItem(LIKED_COMMENTS_KEY) || '[]');
}
function markPostLiked(id) {
  const arr = getLikedPosts();
  if (!arr.includes(id)) { arr.push(id); localStorage.setItem(LIKED_POSTS_KEY, JSON.stringify(arr)); }
}
function markCommentLiked(id) {
  const arr = getLikedComments();
  if (!arr.includes(id)) { arr.push(id); localStorage.setItem(LIKED_COMMENTS_KEY, JSON.stringify(arr)); }
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
  const diff = Date.now() - new Date(dateStr);
  const m = Math.floor(diff / 60000);
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(diff / 86400000);
  if (m < 1) return '방금 전';
  if (m < 60) return `${m}분 전`;
  if (h < 24) return `${h}시간 전`;
  if (d < 7) return `${d}일 전`;
  return new Date(dateStr).toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
}

function showMessage(elId, text, type) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.textContent = text;
  el.className = `form-message ${type}`;
  if (type === 'success') setTimeout(() => { el.className = 'form-message'; el.textContent = ''; }, 3000);
}

async function loadPost() {
  if (!postId) {
    document.getElementById('postDetail').innerHTML =
      '<div class="error-state"><p>잘못된 접근입니다.</p></div>';
    return;
  }

  try {
    const res = await fetch(`/api/posts/${postId}`);
    if (!res.ok) throw new Error();
    const post = await res.json();
    renderPost(post);
    renderComments(post.comments);
    document.title = `${post.title} — FreelanceHub`;
    document.getElementById('commentsSection').style.display = 'block';
  } catch {
    document.getElementById('postDetail').innerHTML =
      '<div class="error-state"><p>게시글을 불러오지 못했습니다.</p></div>';
  }
}

function renderPost(post) {
  const liked = getLikedPosts().includes(post.id);
  document.getElementById('postDetail').innerHTML = `
    <div class="post-detail-header">
      <div class="post-detail-meta">
        <span>${esc(post.category)}</span>
        <span class="post-meta-dot"></span>
        <span>${formatDate(post.createdAt)}</span>
      </div>
      <h1 class="post-detail-title">${esc(post.title)}</h1>
      <div class="post-detail-author">
        <div class="post-detail-avatar">${esc(post.authorInitial)}</div>
        <div>
          <div class="post-detail-author-name">${esc(post.author)}</div>
          <div class="post-detail-author-date">조회 ${post.views}회</div>
        </div>
      </div>
    </div>

    ${post.tags.length ? `
    <div class="post-tags" style="margin-bottom: var(--sp-xxl);">
      ${post.tags.map(t => `<span class="post-tag">${esc(t)}</span>`).join('')}
    </div>` : ''}

    <div class="post-full-content">${esc(post.content)}</div>

    <div class="post-actions-bar">
      <button
        class="like-btn ${liked ? 'liked' : ''}"
        id="likeBtn"
        onclick="likePost()"
        ${liked ? 'disabled' : ''}
      >
        <span>👍</span>
        <span id="likeCount">${post.likes}</span>
        <span>도움이 됐어요</span>
      </button>
      <span class="post-view-count">👁 ${post.views}회 조회</span>
    </div>
  `;
}

async function likePost() {
  if (getLikedPosts().includes(parseInt(postId))) return;
  try {
    const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
    const { likes } = await res.json();
    document.getElementById('likeCount').textContent = likes;
    const btn = document.getElementById('likeBtn');
    btn.classList.add('liked');
    btn.disabled = true;
    markPostLiked(parseInt(postId));
  } catch { /* ignore */ }
}

function renderComments(comments) {
  const countEl = document.getElementById('commentCount');
  if (countEl) countEl.textContent = `${comments.length}개`;

  const list = document.getElementById('commentList');
  if (comments.length === 0) {
    list.innerHTML = '<div class="empty-state" style="padding:32px 0;"><p>아직 댓글이 없습니다. 첫 댓글을 남겨보세요!</p></div>';
    return;
  }
  const likedComments = getLikedComments();
  list.innerHTML = comments.map(c => {
    const liked = likedComments.includes(c.id);
    return `
    <div class="comment-item" id="comment-${c.id}">
      <div class="comment-avatar">${esc(c.authorInitial)}</div>
      <div class="comment-body">
        <div class="comment-meta">
          <span class="comment-author">${esc(c.author)}</span>
          <span class="comment-date">${formatDate(c.createdAt)}</span>
        </div>
        <p class="comment-content">${esc(c.content)}</p>
        <button
          class="comment-like-btn ${liked ? 'liked' : ''}"
          onclick="likeComment(${c.id}, this)"
          ${liked ? 'disabled' : ''}
        >
          👍 <span class="clikes-${c.id}">${c.likes}</span>
        </button>
      </div>
    </div>`;
  }).join('');
}

function appendComment(comment) {
  const list = document.getElementById('commentList');
  // Remove empty state if present
  const empty = list.querySelector('.empty-state');
  if (empty) empty.remove();

  const countEl = document.getElementById('commentCount');
  if (countEl) {
    const n = parseInt(countEl.textContent) + 1;
    countEl.textContent = `${n}개`;
  }

  const el = document.createElement('div');
  el.className = 'comment-item';
  el.id = `comment-${comment.id}`;
  el.innerHTML = `
    <div class="comment-avatar">${esc(comment.authorInitial)}</div>
    <div class="comment-body">
      <div class="comment-meta">
        <span class="comment-author">${esc(comment.author)}</span>
        <span class="comment-date">방금 전</span>
      </div>
      <p class="comment-content">${esc(comment.content)}</p>
      <button class="comment-like-btn" onclick="likeComment(${comment.id}, this)">
        👍 <span class="clikes-${comment.id}">0</span>
      </button>
    </div>`;
  list.appendChild(el);
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function likeComment(commentId, btn) {
  if (getLikedComments().includes(commentId)) return;
  try {
    const res = await fetch(`/api/posts/${postId}/comments/${commentId}/like`, { method: 'POST' });
    const { likes } = await res.json();
    btn.querySelector(`.clikes-${commentId}`).textContent = likes;
    btn.classList.add('liked');
    btn.disabled = true;
    markCommentLiked(commentId);
  } catch { /* ignore */ }
}

// Comment form submit
document.getElementById('commentForm').addEventListener('submit', async e => {
  e.preventDefault();
  const author = document.getElementById('commentAuthor').value.trim();
  const content = document.getElementById('commentContent').value.trim();
  if (!author || !content) return;

  const btn = e.target.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.textContent = '등록 중...';

  try {
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author, content }),
    });
    if (!res.ok) {
      const { error } = await res.json();
      showMessage('commentMessage', error, 'error');
      return;
    }
    const comment = await res.json();
    appendComment(comment);
    document.getElementById('commentContent').value = '';
  } catch {
    showMessage('commentMessage', '댓글 등록에 실패했습니다.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = '댓글 등록';
  }
});

loadPost();

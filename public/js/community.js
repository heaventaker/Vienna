let currentCategory = '전체';
let searchQuery = '';
let searchTimer = null;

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
  return new Date(dateStr).toLocaleDateString('ko-KR');
}

async function loadPosts() {
  const list = document.getElementById('postList');
  list.innerHTML = '<div class="loading-state">게시글을 불러오는 중...</div>';

  const params = new URLSearchParams();
  if (currentCategory !== '전체') params.set('category', currentCategory);
  if (searchQuery) params.set('search', searchQuery);

  try {
    const res = await fetch('/api/posts?' + params);
    const posts = await res.json();
    renderPosts(posts);
    updateSidebarStats(posts);
  } catch {
    list.innerHTML = '<div class="error-state"><p>게시글을 불러오지 못했습니다.</p></div>';
  }
}

function renderPosts(posts) {
  const list = document.getElementById('postList');
  if (posts.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>게시글이 없습니다.</p></div>';
    return;
  }
  list.innerHTML = posts.map(post => `
    <div class="post-item" onclick="location.href='/community/post?id=${post.id}'">
      <div class="post-avatar">${esc(post.authorInitial)}</div>
      <div class="post-body">
        <div class="post-meta">
          <span>${esc(post.author)}</span>
          <span class="post-meta-dot"></span>
          <span>${esc(post.category)}</span>
          <span class="post-meta-dot"></span>
          <span>${formatDate(post.createdAt)}</span>
        </div>
        <div class="post-title">${esc(post.title)}</div>
        <p class="post-excerpt">${esc(post.excerpt)}</p>
        ${post.tags.length ? `<div class="post-tags">${post.tags.map(t => `<span class="post-tag">${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="post-stats">
          <span>👍 ${post.likes}</span>
          <span>💬 ${post.commentCount}개 댓글</span>
          <span>👁 ${post.views}</span>
        </div>
      </div>
    </div>
  `).join('');
}

function updateSidebarStats(posts) {
  const today = new Date().toDateString();
  const todayCount = posts.filter(p => new Date(p.createdAt).toDateString() === today).length;
  const el = document.getElementById('todayCount');
  const el2 = document.getElementById('totalCount');
  if (el) el.textContent = todayCount + '개';
  if (el2) el2.textContent = posts.length + '개';
}

function setSearch(keyword) {
  const input = document.getElementById('searchInput');
  if (input) input.value = keyword;
  searchQuery = keyword;
  loadPosts();
}

// Category pill clicks
document.getElementById('categoryPills').addEventListener('click', e => {
  const pill = e.target.closest('[data-category]');
  if (!pill) return;
  document.querySelectorAll('#categoryPills .sub-nav-pill').forEach(p => p.classList.remove('active'));
  pill.classList.add('active');
  currentCategory = pill.dataset.category;
  loadPosts();
});

// Search input with debounce
document.getElementById('searchInput').addEventListener('input', e => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    searchQuery = e.target.value.trim();
    loadPosts();
  }, 300);
});

loadPosts();

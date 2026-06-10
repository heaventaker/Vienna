const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ===== In-Memory Data Store =====
let nextPostId = 6;
let nextCommentId = 20;

const posts = [
  {
    id: 1,
    title: '3년차 개발 프리랜서가 알려주는 클라이언트 협상 노하우',
    content: `처음 프리랜서를 시작했을 때 가장 어려웠던 게 가격 협상이었습니다. 단가를 올리는 것도, 계약서를 작성하는 것도 막막했는데요. 3년간 겪으면서 터득한 방법들을 공유합니다.

1. 첫 미팅 전에 내 최저선을 정해두기

협상 테이블에 앉기 전에 "이것보다 낮으면 거절한다"는 숫자를 정해두는 것이 중요합니다. 감정적으로 결정하지 말고, 미리 냉정하게 계산해두세요. 월 목표 수익, 작업 시간, 오버헤드 비용을 고려해서 시간당 최저 단가를 구합니다.

2. 고객이 먼저 숫자를 말하게 하기

"예산이 얼마나 되세요?"라는 질문 하나가 협상의 판도를 바꿉니다. 클라이언트가 먼저 숫자를 말하면, 그 숫자 위에서 협상을 시작할 수 있습니다. 생각보다 높은 예산을 갖고 있는 경우가 많습니다.

3. 범위를 구체화해서 단가 올리기

막연한 "웹사이트 개발"이 아닌 페이지 수, 기능 목록, 수정 횟수를 문서화하면 자연스럽게 단가 협상이 됩니다. "이 기능을 추가하면 2주가 더 걸립니다"라는 말이 훨씬 설득력 있습니다.

4. 계약서는 선택이 아닌 필수

구두 약속은 나중에 분쟁의 원인이 됩니다. 간단한 프리랜서 계약서 템플릿을 항상 준비해두세요. 착수금 30~50% 선불 조건도 꼭 넣으시고요.`,
    category: '경험 공유',
    author: '김민준',
    authorInitial: '김',
    tags: ['협상', '계약', '단가'],
    likes: 48,
    views: 342,
    comments: [
      { id: 1, author: '이수연', authorInitial: '이', content: '정말 유익한 글이네요! 특히 고객이 먼저 숫자를 말하게 하는 전략이 실제로 효과가 있더라고요. 저도 이 방법 쓰고 나서 단가가 30% 올랐어요.', likes: 12, createdAt: new Date(Date.now() - 1 * 3600000) },
      { id: 2, author: '박지호', authorInitial: '박', content: '착수금 얘기에 공감합니다. 한 번 미수금 경험 후로는 반드시 50% 선불로 받고 있어요. 처음에 클라이언트가 불편해할 수 있지만, 이걸 당연하게 받아들이는 클라이언트가 좋은 클라이언트더라고요.', likes: 8, createdAt: new Date(Date.now() - 30 * 60000) },
    ],
    createdAt: new Date(Date.now() - 2 * 3600000),
  },
  {
    id: 2,
    title: '디자이너 프리랜서 포트폴리오 플랫폼 뭘 쓰시나요?',
    content: `Behance, Dribbble 말고 클라이언트한테 직접 보여주기 좋은 개인 포트폴리오 사이트 추천해주실 수 있나요?

현재 상황:
- UX/UI 디자이너, 경력 2년차
- Figma로 주로 작업
- 모바일앱, 웹 서비스 위주

Notion 포트폴리오도 봤는데 너무 블로그 느낌이 나서 고민입니다. Webflow나 Framer로 직접 만드는 게 나을까요? 아니면 다른 좋은 플랫폼이 있을까요?

코딩 능력은 HTML/CSS 기본 정도만 가능합니다.`,
    category: '질문 & 답변',
    author: '이수연',
    authorInitial: '이',
    tags: ['포트폴리오', '디자이너', '추천'],
    likes: 31,
    views: 211,
    comments: [
      { id: 3, author: '최다은', authorInitial: '최', content: 'Framer 강력 추천입니다! 코딩 없이도 인터랙션 넣기가 정말 쉽고, 디자인 퀄리티가 확실히 다르게 보여요. 저는 Framer로 포트폴리오 만들고 나서 문의가 2배로 늘었어요.', likes: 15, createdAt: new Date(Date.now() - 3 * 3600000) },
      { id: 4, author: '김민준', authorInitial: '김', content: 'Notion도 템플릿 잘 쓰면 꽤 깔끔하게 나옵니다. 빠르게 업데이트하기 편하다는 장점이 있어요. 다만 클라이언트 인상을 확실히 주고 싶다면 Framer나 Webflow가 맞을 것 같아요.', likes: 6, createdAt: new Date(Date.now() - 4 * 3600000) },
    ],
    createdAt: new Date(Date.now() - 5 * 3600000),
  },
  {
    id: 3,
    title: '프리랜서 세금 신고 처음 하시는 분들을 위한 가이드',
    content: `5월 종합소득세 시즌이 돌아왔습니다. 처음 신고하시는 분들 많이 헷갈리실 것 같아서 핵심만 정리해봤습니다.

1. 사업소득 vs 기타소득

프리랜서 수익은 대부분 사업소득으로 신고합니다. 간혹 기타소득(강연료, 원고료 등)으로 처리되는 경우도 있는데, 반복적인 소득이라면 사업소득이 맞습니다.

2. 경비 처리

업무 관련 지출은 경비로 인정받아 과세표준을 낮출 수 있습니다.
- 소프트웨어 구독료 (Figma, Adobe, AWS 등)
- 장비 구매 (노트북, 모니터, 키보드)
- 인터넷 요금 (업무 비율만큼)
- 교육비 (강의, 책)
- 홈오피스 임차료 일부

3. 단순경비율 vs 기준경비율

연 매출 2,400만원 미만이면 단순경비율을 적용할 수 있어 세금이 훨씬 줄어듭니다. 그 이상이면 기준경비율 또는 실제 경비 기반으로 신고해야 합니다.

4. 4대보험

프리랜서는 지역가입자로 건강보험에 가입합니다. 소득이 높아지면 보험료 부담도 커지니, 소득이 일정 수준 이상이라면 절세 방법을 꼭 검토하세요.`,
    category: '수익 관리',
    author: '박지호',
    authorInitial: '박',
    tags: ['세금', '종합소득세', '경비처리'],
    likes: 127,
    views: 1203,
    comments: [
      { id: 5, author: '정우성', authorInitial: '정', content: '경비처리 항목에 업무용 카페 비용도 들어가나요? 매일 카페에서 일하는데 영수증 모아두면 될지 궁금합니다.', likes: 3, createdAt: new Date(Date.now() - 12 * 3600000) },
      { id: 6, author: '박지호', authorInitial: '박', content: '카페 비용은 업무 목적이 증명되면 가능하긴 한데, 세무조사 시 소명이 필요할 수 있어서 현실적으로는 리스크가 있습니다. 공유오피스 멤버십은 명확하게 인정됩니다.', likes: 9, createdAt: new Date(Date.now() - 11 * 3600000) },
    ],
    createdAt: new Date(Date.now() - 24 * 3600000),
  },
  {
    id: 4,
    title: '프리랜서 업무 자동화 — Notion + Zapier 조합 사용기',
    content: `클라이언트 온보딩, 인보이스 발행, 프로젝트 상태 추적까지 전부 자동화했습니다. 초기 세팅에 하루 걸렸지만 매달 5~6시간씩 아끼고 있어요.

자동화 구조:

1. 클라이언트 온보딩
구글 폼 제출 → Zapier → Notion DB에 자동 추가, 동시에 웰컴 이메일 자동 발송 (Gmail)

2. 프로젝트 상태 관리
Notion 칸반 보드로 [접수 → 진행 중 → 검토 → 완료] 관리
상태 변경 시 Slack 채널에 자동 알림

3. 인보이스 발행
프로젝트 완료 마킹 → Zapier → 구글 독스 템플릿으로 인보이스 자동 생성 → 이메일 발송

총 비용:
- Notion: 무료 (개인 플랜으로 충분)
- Zapier: 월 $20 (Basic 플랜, Zap 5개)

월 5~6시간이면 시간당 5만원으로 계산해도 30만원 절약. ROI 확실합니다.`,
    category: '도구 & 생산성',
    author: '최다은',
    authorInitial: '최',
    tags: ['Notion', '자동화', '생산성', 'Zapier'],
    likes: 89,
    views: 876,
    comments: [
      { id: 7, author: '이수연', authorInitial: '이', content: 'Zapier 대신 Make(Integromat) 써보셨나요? 더 저렴하고 기능도 많아서 저는 Make로 갈아탔어요.', likes: 14, createdAt: new Date(Date.now() - 36 * 3600000) },
    ],
    createdAt: new Date(Date.now() - 2 * 86400000),
  },
  {
    id: 5,
    title: '클라이언트가 대금 지급을 미루고 있어요 — 어떻게 대응하셨나요?',
    content: `납품 후 3주째인데 아직도 정산이 안 됩니다. 이메일도 씹히고 카카오톡 읽씹입니다.

계약서는 있고, 납품 완료 확인 메일도 받았습니다.

내용증명을 보내야 하나요? 소액심판 청구는 얼마부터 가능한가요? 비슷한 경험 있으신 분들 어떻게 해결하셨는지 알고 싶습니다.

금액은 약 150만원입니다.`,
    category: '계약 & 법률',
    author: '정우성',
    authorInitial: '정',
    tags: ['미지급', '법률', '내용증명'],
    likes: 72,
    views: 534,
    comments: [
      { id: 8, author: '김민준', authorInitial: '김', content: '내용증명 먼저 보내보세요. 온라인우체국에서 직접 작성해서 보낼 수 있고, 많은 경우 내용증명만으로 바로 입금됩니다. 그래도 안 되면 소액심판인데, 3,000만원 이하라면 소액사건으로 진행 가능합니다.', likes: 23, createdAt: new Date(Date.now() - 2 * 86400000) },
      { id: 9, author: '박지호', authorInitial: '박', content: '저도 비슷한 경험 있어요. 결국 내용증명 보내니까 3일 만에 입금되더라고요. 법적 행동을 예고한다는 것 자체가 압박이 됩니다. 온라인우체국에서 쉽게 보낼 수 있으니 망설이지 말고 바로 보내세요.', likes: 18, createdAt: new Date(Date.now() - 2 * 86400000) },
    ],
    createdAt: new Date(Date.now() - 3 * 86400000),
  },
];

// ===== Helpers =====
function postSummary(post) {
  return {
    id: post.id,
    title: post.title,
    excerpt: post.content.substring(0, 120).replace(/\n/g, ' ') + '...',
    category: post.category,
    author: post.author,
    authorInitial: post.authorInitial,
    tags: post.tags,
    likes: post.likes,
    views: post.views,
    commentCount: post.comments.length,
    createdAt: post.createdAt,
  };
}

// ===== API Routes =====

// GET /api/posts?category=&search=
app.get('/api/posts', (req, res) => {
  const { category, search } = req.query;
  let result = [...posts];
  if (category && category !== '전체') {
    result = result.filter(p => p.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.content.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(result.map(postSummary));
});

// GET /api/posts/:id
app.get('/api/posts/:id', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  post.views++;
  res.json({ ...post, commentCount: post.comments.length });
});

// POST /api/posts
app.post('/api/posts', (req, res) => {
  const { title, content, category, author, tags } = req.body;
  if (!title?.trim() || !content?.trim() || !category || !author?.trim()) {
    return res.status(400).json({ error: '제목, 내용, 카테고리, 작성자를 입력해주세요.' });
  }
  const post = {
    id: nextPostId++,
    title: title.trim(),
    content: content.trim(),
    category,
    author: author.trim(),
    authorInitial: [...author.trim()][0],
    tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : []),
    likes: 0,
    views: 0,
    comments: [],
    createdAt: new Date(),
  };
  posts.unshift(post);
  res.status(201).json(post);
});

// DELETE /api/posts/:id
app.delete('/api/posts/:id', (req, res) => {
  const idx = posts.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  posts.splice(idx, 1);
  res.json({ ok: true });
});

// POST /api/posts/:id/like
app.post('/api/posts/:id/like', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  post.likes++;
  res.json({ likes: post.likes });
});

// POST /api/posts/:id/comments
app.post('/api/posts/:id/comments', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  const { author, content } = req.body;
  if (!author?.trim() || !content?.trim()) {
    return res.status(400).json({ error: '작성자와 내용을 입력해주세요.' });
  }
  const comment = {
    id: nextCommentId++,
    author: author.trim(),
    authorInitial: [...author.trim()][0],
    content: content.trim(),
    likes: 0,
    createdAt: new Date(),
  };
  post.comments.push(comment);
  res.status(201).json(comment);
});

// POST /api/posts/:id/comments/:commentId/like
app.post('/api/posts/:id/comments/:commentId/like', (req, res) => {
  const post = posts.find(p => p.id === parseInt(req.params.id));
  if (!post) return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
  const comment = post.comments.find(c => c.id === parseInt(req.params.commentId));
  if (!comment) return res.status(404).json({ error: '댓글을 찾을 수 없습니다.' });
  comment.likes++;
  res.json({ likes: comment.likes });
});

// ===== Page Routes =====
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/community', (req, res) => res.sendFile(path.join(__dirname, 'public', 'community.html')));
app.get('/community/write', (req, res) => res.sendFile(path.join(__dirname, 'public', 'community-write.html')));
app.get('/community/post', (req, res) => res.sendFile(path.join(__dirname, 'public', 'community-post.html')));
app.get('/projects', (req, res) => res.sendFile(path.join(__dirname, 'public', 'projects.html')));
app.get('/freelancers', (req, res) => res.sendFile(path.join(__dirname, 'public', 'freelancers.html')));
app.get('/vienna-zone', (req, res) => res.sendFile(path.join(__dirname, 'public', 'vienna-zone.html')));

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`서버 실행 중: http://localhost:${PORT}`);
  });
}

module.exports = app;

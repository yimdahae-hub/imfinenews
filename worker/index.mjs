const hour = 60 * 60 * 1000;
const day = 24 * hour;
const pageSize = 30;
const tokenPattern = /^[0-9a-f]{64}$/;
const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const privateText = /https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?82[\s-]?)?0?1[016789][\s.-]?\d{3,4}[\s.-]?\d{4}|\b\d{6}[\s-]?\d{7}\b/iu;

export function weekFor(now) {
  const seoul = new Date(now + 9 * hour);
  const sinceMonday = (seoul.getUTCDay() + 6) % 7;
  const start = Math.floor(seoul.getTime() / day) * day - sinceMonday * day - 9 * hour;
  return { start, end: start + 7 * day };
}

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

async function authorHash(request) {
  const token = request.headers.get('X-Board-Key') || '';
  if (!tokenPattern.test(token)) return null;
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash), (value) => value.toString(16).padStart(2, '0')).join('');
}

async function listPosts(db, url, week, now) {
  const cursor = url.searchParams.get('before')?.split('.');
  const before = cursor ? Number(cursor[0]) : week.end;
  if (cursor && (cursor.length !== 2 || !Number.isSafeInteger(before) || !idPattern.test(cursor[1]))) {
    return json({ error: '글 목록을 다시 열어 주세요.' }, 400);
  }
  const [page, totals] = await db.batch([
    db.prepare(
      'SELECT id, title, message, created_at FROM good_news_posts WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ? AND (created_at < ? OR (created_at = ? AND id < ?)) ORDER BY created_at DESC, id DESC LIMIT ?'
    ).bind(week.start, week.end, before, before, cursor?.[1] ?? '', pageSize + 1),
    db.prepare(
      'SELECT COUNT(*) AS count, COUNT(DISTINCT author_hash) AS contributors FROM good_news_posts WHERE deleted_at IS NULL AND created_at >= ? AND created_at < ?'
    ).bind(week.start, week.end),
  ]);
  const posts = page.results.slice(0, pageSize);
  const last = posts.at(-1);
  return json({
    week, now, ...totals.results[0],
    posts: posts.map(({ created_at, ...post }) => ({ ...post, date: new Date(created_at).toISOString() })),
    next: page.results.length > pageSize ? `${last.created_at}.${last.id}` : null,
  });
}

async function readSmallJson(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let input = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(input + decoder.decode());
      size += value.length;
      if (size > 4096) {
        await reader.cancel();
        return null;
      }
      input += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  }
}

async function createPost(request, db, author, now) {
  const draft = await readSmallJson(request);
  const id = draft?.id;
  const title = typeof draft?.title === 'string' && draft.title.trim() ? draft.title : '';
  const message = typeof draft?.message === 'string' ? draft.message : '';
  if (typeof id !== 'string' || !idPattern.test(id) || !message.trim() || message.length > 280 || title.length > 80) {
    return json({ error: '소식은 280자, 제목은 80자까지 쓸 수 있어요.' }, 400);
  }
  if (privateText.test(`${title} ${message}`)) {
    return json({ error: '전화번호, 이메일, 인터넷 주소를 빼고 다시 올려 주세요.' }, 400);
  }

  const [, saved] = await db.batch([
    db.prepare(
      'INSERT OR IGNORE INTO good_news_posts (id, author_hash, created_at, title, message) SELECT ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM good_news_posts WHERE author_hash = ? AND created_at >= ?) < 6'
    ).bind(id, author, now, title, message, author, now - hour),
    db.prepare('SELECT title, message FROM good_news_posts WHERE id = ? AND author_hash = ? AND deleted_at IS NULL').bind(id, author),
  ]);
  const row = saved.results[0];
  if (!row) return json({ error: '잠깐 쉬었다가 다시 소식을 올려 주세요.' }, 429);
  if (row.title !== title || row.message !== message) return json({ error: '글을 다시 올려 주세요.' }, 409);
  return json({ id }, 201);
}

async function updatePost(db, method, id, author, week, now) {
  const deletedAt = method === 'DELETE' ? now : null;
  const condition = method === 'DELETE' ? 'IS NULL' : 'IS NOT NULL AND deleted_at >= ?';
  const values = [deletedAt, id, author, week.start, week.end];
  if (method === 'PATCH') values.push(now - 10 * 60 * 1000);
  const result = await db.prepare(
    `UPDATE good_news_posts SET deleted_at = ? WHERE id = ? AND author_hash = ? AND created_at >= ? AND created_at < ? AND deleted_at ${condition}`
  ).bind(...values).run();
  return result.meta.changes ? json({ id }) : json({ error: '이 글을 바꿀 수 없어요.' }, 404);
}

async function board(request, env, url) {
  const db = env.DB;
  if (!db) return json({ error: '지금은 게시판에 연결할 수 없어요.' }, 503);
  const now = Date.now();
  const week = weekFor(now);
  const route = url.pathname.match(/^\/api\/good-news(?:\/([^/]+))?\/?$/);
  if (!route) return json({ error: '게시판 주소를 다시 확인해 주세요.' }, 404);
  const id = route[1];
  const { method } = request;
  if (method === 'GET' && !id) return listPosts(db, url, week, now);
  if (!((method === 'POST' && !id) || (['DELETE', 'PATCH'].includes(method) && idPattern.test(id || '')))) {
    return json({ error: '이 주소에서는 그 동작을 할 수 없어요.' }, 405);
  }
  const origin = request.headers.get('Origin');
  if ((origin && origin !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
    return json({ error: '게시판에서 다시 시도해 주세요.' }, 403);
  }
  const author = await authorHash(request);
  if (!author) return json({ error: '이 브라우저에서 게시판을 다시 열어 주세요.' }, 400);
  if (method === 'POST') return createPost(request, db, author, now);
  return updatePost(db, method, id, author, week, now);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/good-news' || url.pathname.startsWith('/api/good-news/')) {
      try {
        return await board(request, env, url);
      } catch (error) {
        console.error('Good news board request failed', error);
        return json({ error: '지금은 게시판에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.' }, 503);
      }
    }
    return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
  },
};

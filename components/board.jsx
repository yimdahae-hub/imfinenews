'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Globe, Heart, Leaf, PencilLine, Sun, Trash2 } from 'lucide-react';
import { boardExamples } from '../lib/board-examples';

const oldBoardKey = 'goodnews:board:v1';
const writerKey = 'goodnews:board-writer:v1';
const mineKey = 'goodnews:board-mine:v1';
const endpoint = '/api/good-news';
const dateLabel = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' });
const shortDate = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' });
const stages = [
  { name: '씨앗', className: 'seed', slots: [] },
  { name: '새싹', className: 'sprout', slots: [[46, 51], [58, 42]] },
  { name: '자라는 나무', className: 'young', slots: [[49, 32], [35, 43], [64, 44], [42, 57], [58, 57]] },
  { name: '잎이 무성한 나무', className: 'full', slots: [[49, 19], [34, 28], [65, 28], [48, 40], [21, 46], [77, 46], [34, 48], [64, 48], [25, 64], [40, 65], [56, 65], [72, 64]] },
];
const leafColors = ['#d7ed8b', '#ffcf95', '#f8aec3', '#bce8ca', '#ead5ff'];

function GoodNewsTree({ posts, week, count, contributors, activeId, onSelect, example }) {
  const stage = stages[contributors === 0 ? 0 : contributors < 3 ? 1 : contributors < 6 ? 2 : 3];
  const visible = posts.slice(0, stage.slots.length).reverse();
  const selected = visible.find(({ id }) => id === activeId);
  const note = useRef(null);

  useEffect(() => {
    if (activeId) note.current?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return (
    <section className="good-news-tree" aria-labelledby="board-tree-heading">
      <div className="board-tree-header">
        <div>
          <h2 id="board-tree-heading">{example ? '예시 좋은 소식 나무' : '이번 주 좋은 소식 나무'}</h2>
          {week && <p className="board-tree-week">{shortDate.format(week.start)} ~ {shortDate.format(week.end - 1)}</p>}
          <p>{count ? '함께 모은 나뭇잎을 눌러 소식을 읽어 보세요.' : '새로운 소식을 올려 씨앗을 나무로 키워 주세요.'}</p>
        </div>
        {(week || example) && <span aria-live="polite" className="board-tree-count">{example ? '예시 소식' : stage.name} · {count}편</span>}
      </div>
      <div className={'board-tree-picture board-tree-' + stage.className}>
        <div className="board-tree-art" aria-hidden="true">
          <Sun className="board-tree-sun" size={29} />
          <span className="board-tree-earth" />
          <span className="board-tree-stem" />
          <span className="board-canopy canopy-left" />
          <span className="board-canopy canopy-right" />
          <span className="board-canopy canopy-top" />
        </div>
        {visible.map((item, index) => {
          const [left, top] = stage.slots[index];
          const title = (typeof item.title === 'string' && item.title) || item.message;
          return (
            <button key={item.id} type="button" className="board-leaf" aria-pressed={activeId === item.id}
              aria-label={title.slice(0, 75) + ' 소식 읽기'} title={title}
              style={{ left: left + '%', top: top + '%', '--leaf-color': leafColors[index % leafColors.length] }}
              onClick={() => onSelect(item.id)}>
              <Leaf size={18} aria-hidden="true" />
            </button>
          );
        })}
      </div>
      <p className="board-tree-limit">{example ? '친구에게 들려주듯 쓴 글쓰기 예시예요. 실제 게시글은 이번 주 나무에서 볼 수 있어요.' : '소식을 전하는 친구가 늘수록 나무가 자라요. 매주 월요일에 새 씨앗을 심어요.'}</p>
      {count > stage.slots.length && <p className="board-tree-limit">나무에 모든 잎이 보이지 않아도 아래에서 소식을 읽을 수 있어요.</p>}
      <div aria-live="polite">
        {selected && (
          <div className="board-leaf-note" ref={note}>
            <Leaf size={20} aria-hidden="true" />
            <div>
              {selected.date && <time dateTime={selected.date}>{dateLabel.format(new Date(selected.date))}</time>}
              {typeof selected.title === 'string' && selected.title && <h3>{selected.title}</h3>}
              <p>{selected.message}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function fromStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

function getWriterKey() {
  let key = localStorage.getItem(writerKey);
  if (!/^[0-9a-f]{64}$/.test(key || '')) {
    key = Array.from(crypto.getRandomValues(new Uint8Array(32)), (value) => value.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(writerKey, key);
  }
  return key;
}

async function boardRequest(path = '', options = {}) {
  const response = await fetch(endpoint + path, { cache: 'no-store', ...options });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) throw new Error(body?.error || '지금은 게시판을 열 수 없어요. 잠시 뒤 다시 시도해 주세요.');
  return body;
}

export function GoodNewsBoard() {
  const [board, setBoard] = useState(null);
  const [readError, setReadError] = useState('');
  const [legacy, setLegacy] = useState([]);
  const [mine, setMine] = useState({});
  const [busy, setBusy] = useState(false);
  const [readingMore, setReadingMore] = useState(false);
  const [showExamples, setShowExamples] = useState(null);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('');
  const [removed, setRemoved] = useState(null);
  const [selected, setSelected] = useState(null);
  const pendingPost = useRef(null);
  const requestId = useRef(0);

  useEffect(() => {
    const saved = fromStorage(oldBoardKey, []);
    if (Array.isArray(saved)) setLegacy(saved.filter((item) => typeof item?.id === 'string' && typeof item.message === 'string'));
    const own = fromStorage(mineKey, {});
    if (own && typeof own === 'object') setMine(own);
  }, []);

  const refresh = useCallback(async () => {
    const currentRequest = ++requestId.current;
    try {
      const next = await boardRequest();
      if (currentRequest !== requestId.current) return;
      setBoard((current) => current?.week.start === next.week.start && current.older.length
        ? { ...next, older: current.older, olderNext: current.olderNext }
        : { ...next, older: [], olderNext: next.next });
      setReadError('');
    } catch {
      if (currentRequest === requestId.current) setReadError('소식을 불러오지 못했어요.');
    }
  }, []);

  useEffect(() => {
    const check = () => { if (!document.hidden) refresh(); };
    refresh();
    const interval = setInterval(check, 20_000);
    document.addEventListener('visibilitychange', check);
    return () => {
      ++requestId.current;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', check);
    };
  }, [refresh]);

  useEffect(() => {
    if (!board) return;
    const rollover = setTimeout(() => {
      setBoard(null);
      setSelected(null);
      setRemoved(null);
      setShowExamples(false);
      refresh();
    }, Math.max(0, board.week.end - board.now) + 50);
    return () => clearTimeout(rollover);
  }, [board, refresh]);

  async function post(event) {
    event.preventDefault();
    if (!message.trim() || busy) return;
    setBusy(true);
    setStatus('');
    try {
      let item = pendingPost.current;
      if (!item || item.title !== title || item.message !== message) {
        item = { id: crypto.randomUUID(), title, message };
        pendingPost.current = item;
      }
      const key = getWriterKey();
      const { id } = await boardRequest('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Board-Key': key },
        body: JSON.stringify(item),
      });
      const own = { ...fromStorage(mineKey, {}), [id]: true };
      setMine(own);
      try { localStorage.setItem(mineKey, JSON.stringify(own)); } catch {}
      pendingPost.current = null;
      setMessage('');
      setTitle('');
      setRemoved(null);
      setShowExamples(false);
      setStatus('내 소식이 이번 주 나무에 달렸어요.');
      await refresh();
    } catch (error) {
      setStatus(error.message || '글을 올리지 못했어요.');
    } finally {
      setBusy(false);
    }
  }

  async function changePost(id, method) {
    if (busy) return;
    setBusy(true);
    try {
      await boardRequest('/' + id, { method, headers: { 'X-Board-Key': getWriterKey() } });
      if (method === 'DELETE') {
        setBoard((current) => current && { ...current, older: current.older.filter((item) => item.id !== id) });
        setRemoved(id);
        setSelected((current) => current === id ? null : current);
        setStatus('글을 지웠어요.');
      } else {
        setRemoved(null);
        setStatus('지운 글을 되돌렸어요.');
      }
      await refresh();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadMore() {
    if (readingMore || !board?.olderNext) return;
    setReadingMore(true);
    try {
      const next = await boardRequest('?before=' + encodeURIComponent(board.olderNext));
      setBoard((current) => current?.week.start === next.week.start
        ? { ...current, older: [...current.older, ...next.posts], olderNext: next.next }
        : { ...next, older: [], olderNext: next.next });
      setReadError('');
    } catch {
      setReadError('소식을 더 불러오지 못했어요.');
    } finally {
      setReadingMore(false);
    }
  }

  const example = showExamples ?? (board?.count === 0);
  const posts = example ? boardExamples : [...new Map([...(board?.posts || []), ...(board?.older || [])].map((item) => [item.id, item])).values()];

  function openTree(exampleView) {
    setSelected(null);
    setShowExamples(exampleView);
  }

  return (
    <div className="board-layout">
      <section className="content-panel board-write">
        <h2><PencilLine size={24} aria-hidden="true" /> 내 소식 올리기</h2>
        <form className="write-form" onSubmit={post}>
          <label htmlFor="good-news">오늘 친구한테 들려주고 싶은 일이 있었나요?</label>
          <textarea id="good-news" rows={5} maxLength={280} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="오늘 친구가 내 그림 보고 웃었어요. 나도 따라 웃었어요." aria-describedby="board-writing-tip" />
          <p id="board-writing-tip" className="field-note">한 줄만 써도 좋아요. 평소 말하듯 편하게 써 보세요.</p>
          <details className="board-title">
            <summary>한 줄 제목 붙이기 (선택)</summary>
            <label className="sr-only" htmlFor="good-news-title">좋은 소식 제목</label>
            <input id="good-news-title" maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="예를 들면 ‘장갑 찾았다!’" />
          </details>
          <p className="field-note"><Globe size={16} aria-hidden="true" /> 누구나 이 글을 볼 수 있어요. 이름, 학교 이름, 연락처는 빼고 써 주세요.</p>
          <button type="submit" className="button primary" disabled={!board || busy || !message.trim()}>{busy ? '잠시만 기다려 주세요' : '좋은 소식 올리기'}</button>
        </form>
        <div className="board-status"><span role="status">{status}</span>{removed && <button className="text-button" type="button" disabled={busy} onClick={() => changePost(removed, 'PATCH')}>되돌리기</button>}</div>
        {legacy.length > 0 && (
          <details className="board-title board-private-notes">
            <summary>이 브라우저에 저장해 둔 글</summary>
            <p>전에 저장한 글은 여기서 나만 볼 수 있어요.</p>
            <ul>{legacy.map((item) => <li key={item.id}>{item.title && <strong>{item.title} </strong>}{item.message}</li>)}</ul>
          </details>
        )}
      </section>
      <div className="board-read">
        <div className="board-view-switch" role="group" aria-label="좋은 소식 나무 고르기">
          <button className="button secondary" type="button" aria-pressed={!example} onClick={() => openTree(false)}>이번 주 나무</button>
          <button className="button secondary" type="button" aria-pressed={example} onClick={() => openTree(true)}>예시 나무</button>
        </div>
        <GoodNewsTree
          posts={example ? boardExamples : board?.posts || []}
          week={example ? null : board?.week}
          count={example ? boardExamples.length : board?.count || 0}
          contributors={example ? boardExamples.length : board?.contributors || 0}
          activeId={selected}
          onSelect={setSelected}
          example={example}
        />
        <section className="content-panel board-posts" aria-labelledby="posts-heading">
          <h2 id="posts-heading">{example ? '예시로 보는 좋은 소식' : '모아 보는 좋은 소식'}</h2>
          {!example && readError && <p className="board-status" role="status">{readError} <button className="text-button" type="button" onClick={refresh}>다시 불러오기</button></p>}
          {posts.length ? (
            <ul className="post-list">
              {posts.map((item) => (
                <li key={item.id} className="post">
                  <div className="post-meta">
                    {item.date && <time dateTime={item.date}>{dateLabel.format(new Date(item.date))}</time>}
                    {mine[item.id] && <button type="button" className="icon-button" disabled={busy} onClick={() => changePost(item.id, 'DELETE')} aria-label={item.message.slice(0, 34) + ' 글 지우기'} title="글 지우기"><Trash2 size={17} aria-hidden="true" /></button>}
                  </div>
                  {typeof item.title === 'string' && item.title && <h3>{item.title}</h3>}
                  <p>{item.message}</p>
                </li>
              ))}
            </ul>
          ) : !readError && (
            <div className="board-empty">
              <Heart size={32} strokeWidth={1.5} aria-hidden="true" />
              <p>{board ? '이번 주의 첫 소식을 기다리고 있어요.' : '이번 주 소식을 불러오는 중이에요.'}</p>
            </div>
          )}
          {!example && board?.olderNext && <button className="text-button board-more" type="button" disabled={readingMore} onClick={loadMore}>소식 더 읽기</button>}
        </section>
      </div>
    </div>
  );
}

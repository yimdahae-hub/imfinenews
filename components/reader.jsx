'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { BookOpen, Check, ChevronLeft, ChevronRight, CookingPot, ExternalLink, Heart, Image as ImageIcon, Lightbulb, LockKeyhole, MessageCircle, MessagesSquare, PencilLine, Search, Sparkles } from 'lucide-react';
import { CategoryBadge } from './story-grid';
import { formatDate, levels } from '../lib/news';

const steps = [
  { label: '기사 읽기', short: '읽기', icon: BookOpen },
  { label: '출처 살피기', short: '출처', icon: Search },
  { label: '생각 카드', short: '생각', icon: PencilLine },
  { label: 'AI에게 묻기', short: 'AI', icon: Sparkles },
];

const reflectionChoices = [
  { id: 'helped', label: '내가 생각하는 데 도움을 줬어요', note: 'AI의 답을 재료로 삼아 내가 생각했군요.' },
  { id: 'replaced', label: 'AI가 내 생각까지 대신했어요', note: '그럴 수 있어요. 생각 카드로 돌아가 내 말로 다시 써 보면 내 생각을 되찾을 수 있어요.' },
  { id: 'unsure', label: '아직 잘 모르겠어요', note: '아직 몰라도 괜찮아요. 아래 질문에 답하다 보면 알게 될 수도 있어요.' },
];
const sourceQuestions = ['누가 전한 소식인가요?', '언제 나온 소식인가요?', '다른 곳에서도 같은 내용을 말하나요?'];
const decidedExamples = ['무엇을 물어볼지 내가 골랐어요.', 'AI의 답을 믿을지 내가 정했어요.', '생각 카드에 쓸 말은 내가 정했어요.'];

function formatQuestion(text) {
  return text.trim().replace(/[\s?!.,‘’"'“”]+/g, '').normalize();
}

const compareQuestions = ['원문 제목과 쉬운 글 제목은 어떻게 다른가요?', '원문에만 나오는 숫자나 이름이 있나요?', '쉬운 글에서 빠진 내용이 있나요?'];

function OriginalArticle({ story }) {
  const { source } = story;
  return (
    <div className="original-article">
      <p className="original-press">{source.name} <span aria-hidden="true">·</span> <time dateTime={source.date}>{formatDate(source.date)}</time></p>
      <h3>{source.headline}</h3>
      {source.lede && <blockquote>{source.lede}</blockquote>}
      <p>기자가 쓴 기사는 {source.name}에서 그대로 읽을 수 있어요. 새 창이 열려요.</p>
      <a className="button primary" href={source.url} target="_blank" rel="noreferrer">{source.name}에서 원문 읽기 <ExternalLink size={18} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
      <div className="original-compare">
        <h4>원문을 읽고 쉬운 글과 견주어 봐요</h4>
        <ul>{compareQuestions.map((question) => <li key={question}>{question}</li>)}</ul>
      </div>
    </div>
  );
}

function ReadArticle({ story, level, setLevel, headingRef, next }) {
  const [original, setOriginal] = useState(false);
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>내 눈높이로 읽어요</h2>
      <p className="panel-intro">원문 기사를 어린이가 읽기 쉽게 다시 쓴 글이에요. 읽기 편한 단계를 고르거나, 기자가 쓴 원문을 읽어요.</p>
      <div className="reading-levels" role="group" aria-label="읽기 단계">
        {levels.map(({ name, grade }, index) => (
          <button key={name} type="button" aria-pressed={!original && index === level} onClick={() => { setLevel(index); setOriginal(false); }}><strong>{name}</strong><span>{grade}</span></button>
        ))}
        <button type="button" className="level-original" aria-pressed={original} onClick={() => setOriginal(true)}><strong>원문</strong><span>기자가 쓴 기사</span></button>
      </div>
      <div aria-live="polite">
        {original ? <OriginalArticle story={story} /> : (
          <div className={'article-text level-' + level}>
            {story.reading[level].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        )}
      </div>
      {!original && (
        <section className="reading-words" aria-labelledby="words-heading">
          <h3 id="words-heading"><Lightbulb size={19} aria-hidden="true" /> 어려운 말 풀이</h3>
          <dl>{story.vocabulary[level].map(({ term, meaning }) => (
            <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>
          ))}</dl>
        </section>
      )}
      {story.season && (
        <aside id="season-note" className="season-note" aria-labelledby="season-heading">
          <CookingPot size={24} aria-hidden="true" />
          <div>
            <h3 id="season-heading">{story.season.title}</h3>
            <p>{story.season.context}</p>
            <a href={story.season.url} target="_blank" rel="noreferrer">{story.season.source} <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
          </div>
        </aside>
      )}
      <div className="step-actions">
        <button className="button primary" type="button" onClick={next}>다음: 출처 살피기 <ChevronRight size={18} aria-hidden="true" /></button>
      </div>
    </>
  );
}

function SourceCard({ source, label }) {
  return (
    <div className="source-card">
      <span>{label}</span>
      <strong>{source.name}</strong>
      <time dateTime={source.date}>{formatDate(source.date)}</time>
      <a href={source.url} target="_blank" rel="noreferrer">원문 보기 <ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
    </div>
  );
}

function SourceChecklist() {
  const [done, setDone] = useState([false, false, false]);
  const all = done.every(Boolean);
  return (
    <section className="source-check" aria-labelledby="source-check-title">
      <h3 id="source-check-title">소식을 볼 때마다 세 가지를 물어봐요</h3>
      <p>위에서 답을 찾았으면 눌러서 표시해요.</p>
      <div className="source-check-list">
        {sourceQuestions.map((label, index) => (
          <button key={label} type="button" aria-pressed={done[index]} onClick={() => setDone((previous) => previous.map((value, item) => item === index ? !value : value))}>
            <Check size={18} aria-hidden="true" />{label}
          </button>
        ))}
      </div>
      <p className="source-check-result" role="status">{all ? '세 가지를 모두 살폈어요. 다른 소식을 볼 때도 똑같이 물어봐요.' : ''}</p>
    </section>
  );
}

function Sources({ story, headingRef, next }) {
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>이 이야기는 어디서 나왔을까요?</h2>
      <p className="panel-intro">출처는 소식이 처음 나온 곳이에요. 누가 전했는지, 다른 곳에서는 뭐라고 하는지 살펴봐요.</p>
      <div className="source-grid">
        <SourceCard source={story.source} label="이 소식을 전한 곳" />
        <SourceCard source={story.another} label="함께 확인할 자료" />
      </div>
      <h3 className="small-heading">두 자료에서 확인한 사실</h3>
      <ul className="fact-list">
        {story.facts.map((fact) => <li key={fact}><Check size={18} aria-hidden="true" />{fact}</li>)}
      </ul>
      <SourceChecklist />
      <p className="image-note"><ImageIcon size={18} aria-hidden="true" /> 기사 위의 그림은 사진이 아니라 AI로 만든 삽화예요. 실제 모습이 궁금하면 원문 기사를 열어 봐요.</p>
      <div className="step-actions">
        <button className="button primary" type="button" onClick={next}>다음: 내 생각 적기 <ChevronRight size={18} aria-hidden="true" /></button>
      </div>
    </>
  );
}

function AiReflection({ slug, onReturnToThought }) {
  const [choice, setChoice] = useState(null);
  const [decided, setDecided] = useState('');
  const [saved, setSaved] = useState('');
  const picked = reflectionChoices.find(({ id }) => id === choice);

  function save(event) {
    event.preventDefault();
    const value = decided.trim();
    if (!value) return;
    try {
      localStorage.setItem('goodnews:ai-reflection:' + slug, JSON.stringify({ choice, decided: value }));
      setSaved('적어 둔 내용을 이 기기에 저장했어요.');
    } catch {
      setSaved('이 기기에는 저장할 수 없어요. 종이에 적어 둬요.');
    }
  }

  return (
    <section className="ai-reflection" aria-labelledby="ai-reflection-title">
      <h3 id="ai-reflection-title">AI가 도왔나요, 대신했나요?</h3>
      <p>방금 읽은 AI의 답을 떠올리며 하나를 골라요.</p>
      <div className="reflection-choices" role="group" aria-label="AI의 답이 한 일">
        {reflectionChoices.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={choice === id} onClick={() => { setChoice(id); setSaved(''); }}>{label}</button>
        ))}
      </div>
      <div aria-live="polite">
        {picked && (
          <form className="reflection-follow" onSubmit={save}>
            <p className="reflection-note">{picked.note}</p>
            <label htmlFor="ai-decided">AI 답을 보고 나서도 내가 직접 정한 건 뭐였나요?</label>
            <div className="example-list" role="group" aria-label="예시 답 고르기">
              {decidedExamples.map((example) => <button key={example} type="button" onClick={() => { setDecided(example); setSaved(''); }}>{example}</button>)}
            </div>
            <textarea id="ai-decided" rows={2} maxLength={200} value={decided} onChange={(event) => { setDecided(event.target.value); setSaved(''); }} placeholder="예시를 눌러도 좋고, 내 말로 써도 좋아요." />
            <div className="reflection-actions">
              <button className="button primary" disabled={!decided.trim()}><Check size={18} aria-hidden="true" /> 적어 두기</button>
              <button className="button secondary" type="button" onClick={onReturnToThought}><PencilLine size={18} aria-hidden="true" /> 내 생각 카드 다시 보기</button>
            </div>
            {saved && <p className="inline-notice" role="status"><Check size={17} aria-hidden="true" />{saved}</p>}
          </form>
        )}
      </div>
    </section>
  );
}

function AskPractice({ story, level, headingRef, thoughtSaved, onReturnToThought }) {
  const [mode, setMode] = useState('reflect');
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState(null);
  const [replyCount, setReplyCount] = useState(0);
  const isFact = mode === 'facts';
  const { term, meaning } = story.vocabulary[level][0];
  const wordQuestion = '‘' + term + '’의 뜻이 뭐예요?';
  const options = isFact ? [story.question, wordQuestion] : [];
  const helpChoices = [
    { label: '어려운 말을 풀어 주세요', mode: 'facts', text: meaning, kind: 'word' },
    { label: '기사에서 근거를 찾아 주세요', mode: 'facts', text: story.facts[story.factIndex], kind: 'fact' },
    { label: '다른 사람의 입장에서 생각해 볼 질문을 해 주세요', mode: 'reflect', text: story.perspective, kind: 'reflect' },
  ];

  function show(next) {
    setReply(next);
    setReplyCount((count) => count + 1);
  }

  function chooseHelp(choice) {
    setMode(choice.mode);
    setQuestion('');
    show({ question: choice.label, text: choice.text, kind: choice.kind });
  }

  function ask(event) {
    event.preventDefault();
    const typed = question.trim();
    if (!typed) return;
    const normalized = formatQuestion(typed);
    const match = (sample) => formatQuestion(sample) === normalized;
    const word = story.vocabulary.flat().find(({ term: name, alias }) => [name, alias].filter(Boolean).some((label) => [
      '‘' + label + '’의 뜻이 뭐야?', '‘' + label + '’의 뜻이 뭐예요?', label + ' 뜻', label + '이 뭐야', label + '가 뭐야',
      label + '은 무슨 뜻이야', label + '는 무슨 뜻이야', label + '이란 무엇인가요',
      label + '의 뜻이 뭐예요', label + '의 뜻이 뭔가요',
    ].some(match)));
    if (!isFact) {
      show({ question: typed, text: story.perspective, kind: 'reflect' });
    } else if (word) {
      show({ question: typed, text: word.meaning, kind: 'word' });
    } else if ([story.question, ...story.aliases].some(match)) {
      show({ question: typed, text: story.facts[story.factIndex], kind: 'fact' });
    } else {
      show({ question: typed, text: '이 기사만으로는 확인하기 어려워요.', kind: 'unknown' });
    }
  }

  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>AI에게 물어봐요</h2>
      <p className="panel-intro">수업에서 연습하는 대화예요. AI의 답은 미리 준비해 둔 예시예요.</p>
      {thoughtSaved && <p className="inline-notice" role="status"><Check size={17} aria-hidden="true" />{thoughtSaved}</p>}

      <h3 className="small-heading">AI에게 어떤 도움을 부탁할까요?</h3>
      <div className="help-choices" role="group" aria-label="받고 싶은 도움">
        {helpChoices.map((choice) => <button key={choice.label} type="button" onClick={() => chooseHelp(choice)}>{choice.label}</button>)}
      </div>

      <h3 className="small-heading">직접 물어볼 수도 있어요</h3>
      <div className="question-modes" role="group" aria-label="질문 방식">
        {[['reflect', '함께 생각해요', MessageCircle], ['facts', '사실을 알아봐요', Search]].map(([value, label, Icon]) => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => {
            if (mode === value) return;
            setMode(value);
            setQuestion('');
            setReply(null);
          }}><Icon size={18} aria-hidden="true" />{label}</button>
        ))}
      </div>
      {isFact ? (
        <p className="mode-description">확인하고 싶은 사실이나 기사에 나온 어려운 말을 물어봐요.</p>
      ) : (
        <div className="practice-reply starter-reply">
          <span><Sparkles size={16} aria-hidden="true" /> AI가 먼저 물어봐요</span>
          <p>{story.starter}</p>
        </div>
      )}
      {options.length > 0 && <div className="example-list" role="group" aria-label="예시 질문">
        {options.map((example) => <button key={example} type="button" onClick={() => setQuestion(example)}>{example}</button>)}
      </div>}
      <form className="question-form" onSubmit={ask}>
        <label htmlFor="article-question">{isFact ? '내가 묻고 싶은 것' : '내가 하고 싶은 말'}</label>
        <div>
          <input id="article-question" value={question} maxLength={180} onChange={(event) => setQuestion(event.target.value)} placeholder={isFact ? '궁금한 점을 적어 봐요.' : '떠오르는 이야기를 적어 봐요.'} />
          <button className="button primary" disabled={!question.trim()}>{isFact ? '물어보기' : '이야기 이어가기'}</button>
        </div>
      </form>
      <div aria-live="polite">
        {reply && (
          <div className="practice-reply">
            <span><Sparkles size={16} aria-hidden="true" /> {reply.kind === 'word' ? '쉬운 말로 풀어 봐요' : reply.kind === 'reflect' ? '다른 사람의 입장에서 생각해 볼 질문' : 'AI의 답 예시'}</span>
            <p className="asked-question">{reply.question}</p>
            <p>{reply.text}</p>
            {reply.kind === 'fact' && <a href={story.source.url} target="_blank" rel="noreferrer">근거 살피기 · {story.source.name} <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>}
            {reply.kind === 'unknown' && <p className="muted">기사에서 답을 찾을 수 있는 질문으로 바꿔 보거나, 어떤 자료를 더 찾아보면 좋을지 생각해 봐요.</p>}
          </div>
        )}
      </div>
      {reply && reply.kind !== 'unknown' && <AiReflection key={replyCount} slug={story.slug} onReturnToThought={onReturnToThought} />}
      <div className="step-actions">
        <a className="button secondary" href="/today/"><Heart size={18} aria-hidden="true" /> 내 좋은 소식 전하러 가기</a>
      </div>
    </>
  );
}

function FamilyTalk({ story }) {
  const [talked, setTalked] = useState(false);
  const storageKey = 'goodnews:family-talk:' + story.slug;

  useEffect(() => {
    try { setTalked(localStorage.getItem(storageKey) === 'done'); } catch {}
  }, [storageKey]);

  function toggle() {
    const next = !talked;
    setTalked(next);
    try {
      if (next) localStorage.setItem(storageKey, 'done');
      else localStorage.removeItem(storageKey);
    } catch {}
  }

  return (
    <section className="family-talk" aria-labelledby="family-talk-title">
      <span className="family-talk-icon"><MessagesSquare size={28} aria-hidden="true" /></span>
      <div className="family-talk-body">
        <h2 id="family-talk-title">오늘 저녁, 함께 사는 어른과 이야기해 봐요</h2>
        <p className="family-talk-question">{story.dinner}</p>
        <ul className="family-talk-turns">
          <li><strong>나</strong> 먼저 내 대답을 말해요.</li>
          <li><strong>어른</strong> 이어서 어른의 대답을 들어요.</li>
        </ul>
        <p className="family-talk-tip">정답은 없어요. 서로의 대답에서 새로 알게 된 점을 찾아봐요.</p>
        <button type="button" className="talk-check" aria-pressed={talked} onClick={toggle}><Check size={18} aria-hidden="true" /> {talked ? '어른과 이야기했어요' : '이야기하고 나서 눌러요'}</button>
        <details>
          <summary>더 이야기해 볼 질문</summary>
          <ol>{story.family.map((question) => <li key={question}>{question}</li>)}</ol>
        </details>
      </div>
    </section>
  );
}

export function Reader({ story }) {
  const [step, setStep] = useState(0);
  const [level, setLevel] = useState(0);
  const [thought, setThought] = useState('');
  const [hasThought, setHasThought] = useState(false);
  const [thoughtSaved, setThoughtSaved] = useState('');
  const headingRef = useRef(null);
  const moveFocus = useRef(false);
  const storageKey = 'goodnews:thought:' + story.slug;

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved?.trim()) {
        setThought(saved);
        setHasThought(true);
      }
    } catch {}
  }, [storageKey]);

  useEffect(() => {
    if (moveFocus.current) {
      headingRef.current?.focus({ preventScroll: true });
      document.getElementById('reader-steps')?.scrollIntoView({ block: 'start' });
      moveFocus.current = false;
    }
  }, [step]);

  function goTo(next) {
    if (next === step) return;
    moveFocus.current = true;
    setStep(next);
  }

  function saveThought(event) {
    event.preventDefault();
    const value = thought.trim();
    if (!value) return;
    try {
      localStorage.setItem(storageKey, value);
      setThoughtSaved('생각 카드를 이 기기에 저장했어요.');
    } catch {
      setThoughtSaved('이 기기에는 저장할 수 없어요. 그래도 이어서 할 수 있어요.');
    }
    setThought(value);
    setHasThought(true);
    goTo(3);
  }

  return (
    <div className="shell inner-page reader">
      <a className="back-link" href="/#weekly"><ChevronLeft size={18} aria-hidden="true" /> 이번 주 뉴스</a>
      <header className="reader-heading">
        <CategoryBadge category={story.category} />
        <h1>{story.title}</h1>
        <p>{story.summary}</p>
      </header>
      <div className={'reader-image image-' + story.image}>
        <Image src={'/images/' + story.image + '.webp'} alt={story.imageAlt} fill priority sizes="(max-width: 720px) 100vw, 950px" />
        <span className="hero-caption">AI로 만든 삽화</span>
      </div>
      <section className="reader-original" aria-labelledby="original-title">
        <div>
          <h2 id="original-title">이 소식을 전한 기사</h2>
          <p className="reader-original-title">{story.source.headline}</p>
          <p className="reader-original-meta">{story.source.name} <span aria-hidden="true">·</span> <time dateTime={story.source.date}>{formatDate(story.source.date)}</time></p>
        </div>
        <a className="button secondary" href={story.source.url} target="_blank" rel="noreferrer">원문 열기 <ExternalLink size={17} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
      </section>
      <nav className="step-nav" id="reader-steps" aria-label="뉴스 읽기 순서">
        {steps.map(({ label, short, icon: Icon }, index) => (
          <button key={label} type="button" className={index < step ? 'step-done' : undefined} aria-current={index === step ? 'step' : undefined} onClick={() => goTo(index)}>
            <span className="step-number" aria-hidden="true">{index < step ? <Check size={16} /> : index + 1}</span>
            <Icon size={19} aria-hidden="true" /><span className="step-label">{label}</span><span className="step-short" aria-hidden="true">{short}</span>
          </button>
        ))}
      </nav>
      <section className="content-panel">
        {step === 0 && <ReadArticle story={story} level={level} setLevel={setLevel} headingRef={headingRef} next={() => goTo(1)} />}
        {step === 1 && <Sources story={story} headingRef={headingRef} next={() => goTo(2)} />}
        {step === 2 && (
          <>
            <h2 ref={headingRef} tabIndex={-1}>나의 생각 카드</h2>
            <p className="panel-intro">앞에서 본 것은 확인된 사실이에요. 여기에는 내 생각을 써요. AI에게 묻기 전에 한두 문장으로 적어요.</p>
            <div className="thought-prompt"><Lightbulb size={22} aria-hidden="true" />{story.thought}</div>
            <form className="write-form" onSubmit={saveThought}>
              <label htmlFor="thought">내 생각</label>
              <textarea id="thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={360} rows={4} placeholder="나는 이렇게 생각했어요…" />
              <p className="field-note"><LockKeyhole size={16} aria-hidden="true" /> 이 글은 지금 쓰는 기기에만 저장돼요. 다른 사람은 볼 수 없어요.</p>
              <button className="button primary" disabled={!thought.trim()}>생각 저장하고 AI에게 묻기 <ChevronRight size={18} aria-hidden="true" /></button>
            </form>
          </>
        )}
        {step === 3 && (hasThought ? (
          <AskPractice story={story} level={level} headingRef={headingRef} thoughtSaved={thoughtSaved} onReturnToThought={() => goTo(2)} />
        ) : (
          <>
            <h2 ref={headingRef} tabIndex={-1}>AI에게 물어봐요</h2>
            <p className="panel-intro">먼저 기사를 읽고 떠오른 생각을 한 문장 적어요. 내 생각을 저장하면 AI와 질문을 주고받는 연습을 할 수 있어요.</p>
            <div className="step-actions">
              <button className="button primary" type="button" onClick={() => goTo(2)}><PencilLine size={18} aria-hidden="true" /> 내 생각 먼저 적기</button>
            </div>
          </>
        ))}
      </section>
      <FamilyTalk story={story} />
    </div>
  );
}

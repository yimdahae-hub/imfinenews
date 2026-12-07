'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { BookOpen, Check, ChevronLeft, CookingPot, ExternalLink, Heart, Lightbulb, LockKeyhole, MessageCircle, PencilLine, Search, Sparkles } from 'lucide-react';
import { CategoryBadge } from './story-grid';
import { formatDate, levels } from '../lib/news';

const steps = [
  { label: '기사 읽기', icon: BookOpen },
  { label: '출처 살피기', icon: Search },
  { label: '생각 카드', icon: PencilLine },
  { label: 'AI에게 묻기', icon: Sparkles },
];

function formatQuestion(text) {
  return text.trim().replace(/[\s?!.,‘’"'“”]+/g, '').normalize();
}

function ReadArticle({ story, level, setLevel, headingRef, next }) {
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>내 눈높이로 읽어요</h2>
      <div className="reading-levels" role="group" aria-label="읽기 단계">
        {levels.map(({ name, grade }, index) => (
          <button key={name} type="button" aria-pressed={index === level} onClick={() => setLevel(index)}><strong>{name}</strong><span>{grade}</span></button>
        ))}
      </div>
      <div className={'article-text level-' + level} aria-live="polite">
        {story.reading[level].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <details className="reading-words">
        <summary>어려운 말 풀어 보기</summary>
        <dl>{story.vocabulary[level].map(({ term, meaning }) => (
          <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>
        ))}</dl>
      </details>
      {story.season && (
        <aside id="season-note" className="season-note" aria-labelledby="season-heading">
          <CookingPot size={22} aria-hidden="true" />
          <div>
            <h3 id="season-heading">{story.season.title}</h3>
            <p>{story.season.context}</p>
            <a href={story.season.url} target="_blank" rel="noreferrer">{story.season.source} <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
          </div>
        </aside>
      )}
      <button className="button primary" type="button" onClick={next}><Search size={18} aria-hidden="true" /> 출처 살피기</button>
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

function Sources({ story, headingRef, next }) {
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>이 이야기는 어디서 나왔을까요?</h2>
      <p className="panel-intro">누가 전했는지, 어떤 증거가 있는지, 다른 출처는 뭐라고 하는지 살펴봐요.</p>
      <div className="source-grid">
        <SourceCard source={story.source} label="보도 매체 · 보도일" />
        <SourceCard source={story.another} label="함께 확인할 자료 · 공개일" />
      </div>
      <h3 className="small-heading">확인된 사실</h3>
      <ul className="fact-list">
        {story.facts.map((fact) => <li key={fact}><Check size={18} aria-hidden="true" />{fact}</li>)}
      </ul>
      <button className="button primary" type="button" onClick={next}><PencilLine size={18} aria-hidden="true" /> 나의 생각 적기</button>
    </>
  );
}

function AskPractice({ story, level, headingRef, thoughtSaved, onReturnToThought }) {
  const [mode, setMode] = useState('reflect');
  const [question, setQuestion] = useState('');
  const [reply, setReply] = useState(null);
  const isFact = mode === 'facts';
  const { term, meaning } = story.vocabulary[level][0];
  const wordQuestion = '‘' + term + '’의 뜻이 뭐야?';
  const options = isFact ? [story.question, wordQuestion] : [];
  const helpChoices = [
    { label: '어려운 말 풀어 줘', mode: 'facts', text: meaning, kind: 'word' },
    { label: '다른 쪽에서 생각해 볼 질문을 해 줘', mode: 'reflect', text: story.perspective, kind: 'reflect' },
    { label: '기사에서 근거를 찾아 줘', mode: 'facts', text: story.facts[story.factIndex], kind: 'fact' },
  ];

  function chooseHelp(choice) {
    setMode(choice.mode);
    setQuestion('');
    setReply({ question: choice.label, text: choice.text, kind: choice.kind, guided: true });
  }

  function ask(event) {
    event.preventDefault();
    const typed = question.trim();
    if (!typed) return;
    const normalized = formatQuestion(typed);
    const match = (sample) => formatQuestion(sample) === normalized;
    const word = story.vocabulary.flat().find(({ term: name, alias }) => [name, alias].filter(Boolean).some((label) => [
      '‘' + label + '’의 뜻이 뭐야?', label + ' 뜻', label + '이 뭐야', label + '가 뭐야',
      label + '은 무슨 뜻이야', label + '는 무슨 뜻이야', label + '이란 무엇인가요',
      label + '의 뜻이 뭐예요', label + '의 뜻이 뭔가요',
    ].some(match)));
    if (!isFact) {
      setReply({ question: typed, text: story.perspective, kind: 'reflect' });
    } else if (word) {
      setReply({ question: typed, text: word.meaning, kind: 'word' });
    } else if ([story.question, ...story.aliases].some(match)) {
      setReply({ question: typed, text: story.facts[story.factIndex], kind: 'fact' });
    } else {
      setReply({ question: typed, text: '이 기사만으로는 확인하기 어려워요.', kind: 'unknown' });
    }
  }

  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>AI에게 묻기</h2>
      <p className="panel-intro">기사에서 시작하는 수업용 대화예요. 답변은 미리 준비한 예시예요.</p>
      {thoughtSaved && <p className="inline-notice" role="status"><Check size={17} aria-hidden="true" />{thoughtSaved}</p>}
      <div className="question-modes" role="group" aria-label="질문 방식">
        {[['facts', '사실을 알아봐요', Search], ['reflect', '함께 생각해요', MessageCircle]].map(([value, label, Icon]) => (
          <button key={value} type="button" aria-pressed={mode === value} onClick={() => {
            if (mode === value) return;
            setMode(value);
            setQuestion('');
            setReply(null);
          }}><Icon size={17} aria-hidden="true" />{label}</button>
        ))}
      </div>
      {isFact ? (
        <p className="mode-description">확인하고 싶은 사실이나 기사에 나온 어려운 말을 물어봐요.</p>
      ) : (
        <div className="practice-reply starter-reply">
          <span><Sparkles size={16} aria-hidden="true" /> 첫 질문</span>
          <p>{story.starter}</p>
        </div>
      )}
      <details className="help-choices">
        <summary>AI에게 어떤 도움을 부탁할까?</summary>
        <div className="example-list" role="group" aria-label="받고 싶은 도움">
          {helpChoices.map((choice) => <button key={choice.label} type="button" onClick={() => chooseHelp(choice)}>{choice.label}</button>)}
        </div>
      </details>
      {options.length > 0 && <div className="example-list" aria-label="예시 질문">
        {options.map((example) => <button key={example} type="button" onClick={() => setQuestion(example)}>{example}</button>)}
      </div>}
      <form className="question-form" onSubmit={ask}>
        <label htmlFor="article-question">{isFact ? '내가 묻고 싶은 것' : '내가 하고 싶은 말'}</label>
        <div>
          <input id="article-question" value={question} maxLength={180} onChange={(event) => setQuestion(event.target.value)} placeholder={isFact ? '궁금한 점을 적어 봐요.' : '떠오르는 이야기를 적어 봐.'} />
          <button className="button primary" disabled={!question.trim()}>{isFact ? '물어보기' : '이야기 이어가기'}</button>
        </div>
      </form>
      <div aria-live="polite">
        {reply && (
          <div className="practice-reply">
            <span><Sparkles size={16} aria-hidden="true" /> {reply.kind === 'word' ? '쉬운 말로 풀어 봐요' : isFact ? '답변 예시' : '다른 입장에서 생각할 질문'}</span>
            <p className="asked-question">{reply.question}</p>
            <p>{reply.text}</p>
            {reply.kind === 'fact' && <a href={story.source.url} target="_blank" rel="noreferrer">근거 살피기 · {story.source.name} <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>}
            {reply.kind === 'unknown' && <p className="muted">기사에서 답을 찾을 수 있는 질문으로 바꿔 보거나, 어떤 자료를 더 찾아보면 좋을지 생각해 봐요.</p>}
            {reply.guided && (
              <div className="reply-follow-up">
                <p>이 답을 보고 네 생각에 더하고 싶은 게 있어?</p>
                <button className="text-button" type="button" onClick={onReturnToThought}>내 생각 카드 다시 보기</button>
              </div>
            )}
          </div>
        )}
      </div>
      <a className="button secondary next-activity" href="/today/"><Heart size={18} aria-hidden="true" /> 내 좋은 소식 전하기</a>
    </>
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
      headingRef.current?.scrollIntoView({ block: 'start' });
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
      setThoughtSaved('생각 카드를 이 브라우저에 저장했어요.');
    } catch {
      setThoughtSaved('이 브라우저의 저장 공간을 사용할 수 없어요.');
    }
    setThought(value);
    setHasThought(true);
    goTo(3);
  }

  return (
    <div className="shell inner-page">
      <a className="back-link" href="/#weekly"><ChevronLeft size={18} aria-hidden="true" /> 이번 주 뉴스</a>
      <div className="reader-heading">
        <div className="story-meta"><CategoryBadge category={story.category} /></div>
        <h1>{story.title}</h1>
      </div>
      <section className="reader-original" aria-labelledby="original-title">
        <div>
          <h2 id="original-title">원문 먼저 보기</h2>
          <p className="reader-original-title">{story.source.headline}</p>
          <p className="reader-original-meta">{story.source.name} <span aria-hidden="true">·</span> <time dateTime={story.source.date}>{formatDate(story.source.date)}</time></p>
        </div>
        <a className="button secondary" href={story.source.url} target="_blank" rel="noreferrer">언론사 원문 열기 <ExternalLink size={17} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a>
      </section>
      <div className={'reader-image image-' + story.image}>
        <Image src={'/images/' + story.image + '.webp'} alt={story.imageAlt} fill priority sizes="(max-width: 720px) 100vw, 950px" />
        <span className="hero-caption">AI로 만든 삽화</span>
      </div>
      <div className="reader-layout">
        <nav className="step-nav" aria-label="뉴스 읽기 순서">
          {steps.map(({ label, icon: Icon }, index) => (
            <button key={label} type="button" aria-current={index === step ? 'step' : undefined} onClick={() => goTo(index)}>
              <Icon size={19} aria-hidden="true" /><span>{label}</span>
            </button>
          ))}
        </nav>
        <section className="content-panel">
          {step === 0 && <ReadArticle story={story} level={level} setLevel={setLevel} headingRef={headingRef} next={() => goTo(1)} />}
          {step === 1 && <Sources story={story} headingRef={headingRef} next={() => goTo(2)} />}
          {step === 2 && (
            <>
              <h2 ref={headingRef} tabIndex={-1}>나의 생각 카드</h2>
              <p className="panel-intro">AI에게 묻기 전에 지금 떠오른 내 생각을 한두 문장으로 적어요.</p>
              <div className="thought-prompt"><Lightbulb size={20} aria-hidden="true" />{story.thought}</div>
              <form className="write-form" onSubmit={saveThought}>
                <label htmlFor="thought">내 생각</label>
                <textarea id="thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={360} rows={4} placeholder="나는 이렇게 생각했어요…" />
                <p className="field-note"><LockKeyhole size={15} aria-hidden="true" /> 이 글은 이 브라우저에만 저장해요.</p>
                <button className="button primary" disabled={!thought.trim()}><Sparkles size={18} aria-hidden="true" /> 생각 저장하고 AI에게 묻기</button>
              </form>
            </>
          )}
          {step === 3 && (hasThought ? (
            <AskPractice story={story} level={level} headingRef={headingRef} thoughtSaved={thoughtSaved} onReturnToThought={() => goTo(2)} />
          ) : (
            <>
              <h2 ref={headingRef} tabIndex={-1}>AI에게 묻기</h2>
              <p className="panel-intro">먼저 이 기사를 읽고 떠오른 생각을 한 문장 적어 봐요. 저장하면 AI와 질문을 주고받는 연습을 할 수 있어요.</p>
              <button className="button primary" type="button" onClick={() => goTo(2)}><PencilLine size={18} aria-hidden="true" /> 내 생각 먼저 적기</button>
            </>
          ))}
        </section>
      </div>
      <details className="family-note">
        <summary><MessageCircle size={20} aria-hidden="true" /> 보호자와 이야기해요</summary>
        <ol>{story.family.map((question) => <li key={question}>{question}</li>)}</ol>
      </details>
    </div>
  );
}

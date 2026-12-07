'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronLeft, CircleHelp, ExternalLink, Image as ImageIcon, Lightbulb, Newspaper, PartyPopper, RotateCcw, ScanSearch, Sparkles, Sticker, X } from 'lucide-react';
import { stories } from '../lib/news';
import { ImageMission, SharedPostMission } from './news-missions';

const story = stories[0];
const aiSummarySource = 'https://www.news1.kr/society/general-society/6366240';
const otherReport = story.source.url;
const promptOptions = [
  { title: '짧게 묻기', text: '새로 찾은 곤충에 대해 알려 줘.', note: '어떤 곤충인지 알아볼 때 쓸 수 있어요. 542종이 어디서 확인됐는지 알고 싶다면 궁금한 숫자를 넣어 봐요.' },
  { title: '숫자와 출처를 넣어 묻기', text: '542종을 확인한 곳은 어디야? 처음 발표한 자료도 알려 줘.', note: '숫자와 출처를 구체적으로 물었어요. 답을 받으면 알려 준 자료를 열어 숫자와 장소를 직접 찾아봐요.' },
];
const claims = [
  { text: '세 섬에서 생물 542종을 확인했어요.', supported: true, reason: '처음 발표한 자료와 연합뉴스 기사에 모두 조사한 섬 세 곳과 542종이라는 숫자가 나와요.' },
  { text: '비단벌레를 세계에서 처음 발견했어요.', supported: false, reason: '뉴스1 제목에는 ‘국내 첫 발견’이라고 나와요. 연합뉴스 기사에서는 일본과 베트남에도 산다고 설명해요.' },
  { text: '비단벌레는 거문도에서 발견됐어요.', supported: true, reason: '발견한 곳은 거문도예요. 조사한 섬은 세 곳이므로 ‘조사한 곳’과 ‘발견한 곳’을 따로 살펴봐요.' },
];

const progressKey = 'goodnews:news-stickers:v2';
const previousTreeKey = 'goodnews:news-tree:v1';
const oldStickerKey = 'goodnews:news-missions:v1';
const celebrationKey = 'goodnews:news-tree-unlock-shown:v1';
const missions = [
  { id: 'headlines', title: '코끼리가 정말 새끼 사자를 구했을까?', description: '사람들이 공유한 사진을 보고, 처음 올린 사람과 원래 사진을 찾아봐요.', icon: Newspaper, sticker: '진짜 사진 찾기', component: SharedPostMission },
  { id: 'images', title: '비단벌레는 진짜 어떻게 생겼을까?', description: '비단벌레를 담은 두 이미지를 보고, 실제 곤충을 찍은 사진을 골라요.', icon: ImageIcon, sticker: '사진과 AI 그림', component: ImageMission },
  { id: 'ai', title: 'AI가 뉴스를 제대로 읽었을까?', description: 'AI 요약에 나온 숫자와 장소가 기사와 보도자료에도 나오는지 찾아봐요.', icon: ScanSearch, sticker: 'AI 요약 확인', component: AiEvidenceMission },
];
const missionExamples = {
  headlines: [
    { label: '먼저 살핀 점', text: '사진을 처음 올린 곳을 찾아봤어요.' },
    { label: '찾은 단서', text: '처음 올린 곳은 만우절 사진이라고 밝혔고, AFP는 코끼리와 사자가 따로 찍힌 원본 사진을 찾았어요.', url: 'https://factcheck.afp.com/no-elephant-was-not-photographed-carrying-lion-cub-its-trunk', source: 'AFP 팩트체크' },
  ],
  images: [
    { label: '고른 자료', text: '두 이미지 중 오른쪽을 골랐어요.' },
    { label: '찾은 단서', text: '원본 사진의 기록에 곤충 이름과 촬영자 이름이 나와요.', url: 'https://commons.wikimedia.org/wiki/File:Chrysochroa_fulgidissima_01.jpg', source: '위키미디어의 사진 원본' },
  ],
  ai: [
    { label: '기사에서 확인한 말', text: '흑산도·사옥도·거문도에서 생물 542종을 확인했어요.', url: story.another.url, source: '국립호남권생물자원관 발표' },
    { label: '범위를 살펴본 말', text: '비단벌레는 우리나라에서 처음 기록됐어요. 세계에서 처음 발견했다는 말은 자료와 맞지 않아요.' },
  ],
};

function readLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function readProgress() {
  const current = readLocal(progressKey, {});
  const previous = readLocal(previousTreeKey, {});
  const oldStickers = readLocal(oldStickerKey, []);
  const progress = {};
  for (const { id } of missions) {
    const findings = current[id] ?? previous[id]?.findings;
    if (Array.isArray(findings)) {
      progress[id] = findings.filter((item) => typeof item?.label === 'string' && typeof item.text === 'string').slice(0, 3);
    } else if (Array.isArray(oldStickers) && oldStickers.includes(id)) {
      progress[id] = [];
    }
  }
  return progress;
}

function Findings({ progress, headingRef, example }) {
  const finished = missions.filter(({ id }) => progress[id]);
  return (
    <section className="discovery-findings" aria-labelledby="findings-title">
      <h2 id="findings-title" ref={headingRef} tabIndex={-1}>{example ? '미션에서 찾은 단서 예시' : '내가 발견한 것'}</h2>
      {finished.length === 0 ? (
        <p className="findings-empty">미션을 마치면 내가 모은 단서가 여기에 보여요.</p>
      ) : (
        <ul className="finding-list">
          {finished.map(({ id, sticker, icon: Icon }) => (
            <li key={id}>
              <Icon size={19} aria-hidden="true" />
              {progress[id].length > 0 ? (
                <dl>
                  {progress[id].map(({ label, text, source, url }) => (
                    <div key={label + text}>
                      <dt>{label}</dt><dd>{text}</dd>
                      {source && <dd><a className="finding-example-link" href={url} target="_blank" rel="noreferrer">{source} <ExternalLink size={13} aria-hidden="true" /><span className="sr-only"> (새 탭)</span></a></dd>}
                    </div>
                  ))}
                </dl>
              ) : <p>{sticker} 스티커가 있어요. 다시 해 보면 내가 발견한 것도 남길 수 있어요.</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function NewsMissions() {
  const [current, setCurrent] = useState(null);
  const [progress, setProgress] = useState({});
  const [example, setExample] = useState(false);
  const [notice, setNotice] = useState('');
  const count = Object.keys(progress).length;
  const complete = count === missions.length;
  const Mission = current?.component;
  const nextMission = missions.find(({ id }) => id !== current?.id && !progress[id]);
  const visibleProgress = example ? missionExamples : progress;
  const heading = useRef(null);
  const findingsHeading = useRef(null);
  const focusTarget = useRef(null);
  const celebration = useRef(null);
  const celebrationShown = useRef(false);
  const missionPanel = useRef(null);

  useEffect(() => {
    setProgress(readProgress());
    function sync(event) {
      if ([progressKey, previousTreeKey, oldStickerKey].includes(event.key)) setProgress(readProgress());
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (focusTarget.current) {
      const target = focusTarget.current === 'findings' ? findingsHeading.current : heading.current;
      target?.focus();
      focusTarget.current = null;
    }
  }, [current]);

  useEffect(() => {
    if (notice && !celebration.current?.open) missionPanel.current?.querySelector('.mission-result')?.focus();
  }, [notice]);

  const showCelebration = useCallback(() => {
    if (celebrationShown.current || readLocal(celebrationKey, false) === true) return;
    celebration.current.showModal();
    celebrationShown.current = true;
    saveLocal(celebrationKey, true);
  }, []);

  useEffect(() => {
    if (complete) showCelebration();
  }, [complete, showCelebration]);

  function show(mission) {
    focusTarget.current = 'heading';
    setNotice('');
    setExample(false);
    setCurrent(mission);
  }

  function finish(findings) {
    const next = { ...progress, ...readProgress() };
    const previous = next[current.id];
    next[current.id] = findings;
    if (Object.keys(next).length === missions.length) showCelebration();
    setProgress(next);
    saveLocal(progressKey, next);
    setNotice(previous ? '내가 발견한 내용을 모았어요.' : current.sticker + ' 스티커를 받았어요!');
  }

  function goToFindings() {
    celebration.current.close();
    if (!current) {
      findingsHeading.current?.focus();
      return;
    }
    setNotice('');
    focusTarget.current = 'findings';
    setCurrent(null);
  }

  return (
    <div className="news-missions">
      <dialog className="mission-celebration" ref={celebration} aria-labelledby="celebration-title" aria-describedby="celebration-description">
        <button className="icon-button celebration-close" type="button" onClick={() => celebration.current.close()} aria-label="축하 화면 닫기"><X size={19} aria-hidden="true" /></button>
        <span className="celebration-icon"><PartyPopper size={31} aria-hidden="true" /></span>
        <h2 id="celebration-title">스티커를 다 모았어요!</h2>
        <p id="celebration-description">세 미션에서 찾은 단서를 한곳에 모았어요.</p>
        <button type="button" className="button primary" onClick={goToFindings}>내가 발견한 것 보기</button>
      </dialog>
      {current ? (
        <section className="content-panel active-mission" ref={missionPanel}>
          <button type="button" className="back-link mission-back" onClick={() => show(null)}><ChevronLeft size={18} aria-hidden="true" /> 미션 목록</button>
          <h2 ref={heading} tabIndex={-1}>{current.title}</h2>
          <Mission key={current.id} onFinish={finish} />
          {notice && (
            <div className="mission-finish">
              <p role="status" className="sticker-notice"><Sticker size={20} aria-hidden="true" />{notice}</p>
              <button type="button" className="button primary" onClick={() => show(nextMission ?? null)}>{nextMission ? '다음 미션 해 보기' : '미션 목록으로'}</button>
            </div>
          )}
        </section>
      ) : (
        <>
          <section aria-labelledby="mission-heading">
            <h2 className="mission-heading" id="mission-heading" ref={heading} tabIndex={-1}>어떤 미션을 해 볼까요?</h2>
            <div className="mission-grid">
              {missions.map((mission) => {
                const { id, icon: Icon, title, description } = mission;
                return (
                  <button type="button" className={'mission-tile mission-tile-' + id} key={id} onClick={() => show(mission)}>
                    <span className={'mission-tile-icon mission-' + id}><Icon size={26} aria-hidden="true" /></span>
                    <strong>{title}</strong>
                    <span>{description}</span>
                    <span className="mission-tile-action">{progress[id] ? '다시 해 보기' : '시작하기'}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <div className="mission-example-switch">
            <button className="button secondary" type="button" aria-pressed={example} onClick={() => setExample(!example)}>
              <BookOpen size={17} aria-hidden="true" /> {example ? '내 스티커로 돌아가기' : '미션 결과 예시 보기'}
            </button>
            {example && <p>미션 세 개를 마쳤을 때의 예시예요. 아래에서 직접 해 볼 수 있어요.</p>}
          </div>
          <div className="discovery-grid">
            <section className="sticker-box" aria-labelledby="sticker-heading">
              <h2 id="sticker-heading">{example ? '예시 스티커' : '내 스티커'} <span>{example ? missions.length : count} / {missions.length}</span></h2>
              {!example && <p>미션 하나를 마치면 스티커 한 장을 받아요.</p>}
              <ul>
                {missions.map(({ id, sticker, icon: Icon }) => (
                  <li key={id} className={visibleProgress[id] ? 'sticker-earned' : ''}>
                    <Icon size={22} aria-hidden="true" /><span>{sticker}<span className="sr-only">{visibleProgress[id] ? ' 스티커를 모았어요' : ' 스티커를 아직 모으지 않았어요'}</span></span>
                  </li>
                ))}
              </ul>
            </section>
            <Findings progress={visibleProgress} headingRef={findingsHeading} example={example} />
          </div>
        </>
      )}
    </div>
  );
}


function AiEvidenceMission({ onFinish }) {
  const [prompt, setPrompt] = useState(null);
  const [step, setStep] = useState(0);
  const [marks, setMarks] = useState([null, null, null]);
  const [checked, setChecked] = useState(false);
  const [reason, setReason] = useState('');
  const heading = useRef(null);
  const focusNext = useRef(false);

  useEffect(() => {
    if (focusNext.current) {
      heading.current?.focus();
      focusNext.current = false;
    }
  }, [step]);

  function go(next) {
    focusNext.current = true;
    setStep(next);
  }

  function restart() {
    setPrompt(null);
    setMarks([null, null, null]);
    setReason('');
    setChecked(false);
    go(0);
  }

  function checkAnswers() {
    setChecked(true);
    const found = claims.filter((claim, index) => claim.supported && marks[index] === true);
    const needsEvidence = claims.find((claim, index) => !claim.supported && marks[index] === false);
    const findings = [];
    if (found.length > 0) findings.push({ label: '기사에서 내가 찾은 내용', text: found.map(({ text }) => text).join(' ') });
    if (needsEvidence) findings.push({ label: '자료와 다른 말', text: needsEvidence.text });
    if (findings.length === 0) {
      findings.push({ label: '기사에서 다시 살펴본 내용', text: '기사에는 비단벌레가 거문도에서 발견됐다고 나와요.' });
    }
    if (reason.trim()) findings.push({ label: '내가 찾은 단서', text: reason.trim() });
    onFinish(findings);
  }

  return (
    <div className="lab-layout evidence-mission">
      <aside className="lab-outline">
        <h2>AI 답변 살펴보기</h2>
        <ol>
          <li aria-current={step === 0 ? 'step' : undefined}><span>1</span> AI 요약 읽기</li>
          <li aria-current={step === 1 ? 'step' : undefined}><span>2</span> 기사와 비교하기</li>
        </ol>
        <a className="back-link" href={'/news/' + story.slug + '/'}><BookOpen size={17} aria-hidden="true" /> 관련 기사 읽기</a>
      </aside>
      <div className="evidence-mission-body">
        {step === 0 ? (
          <>
            <h2 ref={heading} tabIndex={-1}>뉴스1의 AI 요약을 읽어요</h2>
            <p className="panel-intro">뉴스1이 기사에 붙인 AI 요약이에요. 542종은 어디에서 확인한 걸까요?</p>
            <div className="evidence-card real-ai-summary">
              <h3>뉴스1 기사 화면의 AI 요약 중 일부</h3>
              <ul><li>호남권생물자원관, 거문도서 국내 미기록종 발견</li><li>탐사서 멸종위기 15종 등 총 542종 확인</li></ul>
              <a href={aiSummarySource} target="_blank" rel="noreferrer">뉴스1 기사에서 AI 요약 보기<span className="sr-only"> (새 탭)</span></a>
            </div>
            <button className="button primary lab-next" type="button" onClick={() => go(1)}><ScanSearch size={18} aria-hidden="true" /> 기사와 비교하기</button>
            <details className="reading-words">
            <summary>AI에게 어떻게 물어보면 좋을까요?</summary>
            <div className="lab-prompts" role="group" aria-label="AI 질문 비교">
              {promptOptions.map((option, index) => (
                <button type="button" key={option.title} aria-pressed={prompt === index} onClick={() => setPrompt(index)}>
                  <strong>{option.title}</strong><span>{option.text}</span>
                </button>
              ))}
            </div>
            <div aria-live="polite">
              {prompt !== null && (
                <div className="practice-reply">
                  <span><Sparkles size={17} aria-hidden="true" /> 이 질문으로 알 수 있는 것</span>
                  <p>{promptOptions[prompt].note}</p>
                </div>
              )}
            </div>
            </details>
          </>
        ) : (
          <>
            <h2 ref={heading} tabIndex={-1}>어떤 말이 자료와 같을까요?</h2>
            <p className="panel-intro">두 자료를 읽고 아래 연습 문장 세 개를 하나씩 확인해요.</p>
            <div className="real-source-grid">
              <div className="evidence-card">
                <h3>처음 발표한 곳</h3>
                <p>국립호남권생물자원관은 흑산도, 사옥도, 거문도에서 생물 542종을 확인했다고 밝혔어요.</p>
                <a href={story.another.url} target="_blank" rel="noreferrer">국립호남권생물자원관 보도자료<span className="sr-only"> (새 탭)</span></a>
              </div>
              <div className="evidence-card">
                <h3>다른 매체의 기사</h3>
                <p>연합뉴스도 542종을 보도했어요. 비단벌레를 찾은 곳은 거문도이고, 일본과 베트남에도 산다고 설명해요.</p>
                <a href={otherReport} target="_blank" rel="noreferrer">연합뉴스 기사 보기<span className="sr-only"> (새 탭)</span></a>
              </div>
            </div>
            <p className="mode-description">연합뉴스도 생물자원관의 발표를 전했어요. 읽는 곳이 달라도 처음에 알려 준 곳은 같을 수 있어요.</p>
            <div className="claim-list">
              {claims.map((claim, index) => (
                <fieldset key={claim.text} className="claim">
                  <legend>{claim.text}</legend>
                  <div className="claim-options">
                    {[true, false].map((value) => (
                      <button key={String(value)} type="button" aria-pressed={marks[index] === value} onClick={() => {
                        setMarks((previous) => previous.map((mark, item) => item === index ? value : mark));
                        setChecked(false);
                      }}>{value ? '자료에 나와요' : '자료와 달라요'}</button>
                    ))}
                  </div>
                  {checked && <p className="claim-feedback">{marks[index] === claim.supported ? <Check size={17} aria-hidden="true" /> : <CircleHelp size={17} aria-hidden="true" />}{claim.reason}</p>}
                </fieldset>
              ))}
            </div>
            <div className="mission-form evidence-reason">
              <label htmlFor="evidence-reason">어떤 말이나 숫자를 보고 골랐나요? <span>(선택)</span></label>
              <input id="evidence-reason" maxLength={100} value={reason} onChange={(event) => { setReason(event.target.value); setChecked(false); }} />
            </div>
            <button className="button primary" type="button" disabled={marks.includes(null) || checked} onClick={checkAnswers}><Check size={18} aria-hidden="true" /> 확인하기 · {marks.filter((mark) => mark !== null).length}/{claims.length}</button>
            <div aria-live="polite">
              {checked && (
                <div className="mission-result" tabIndex={-1}>
                  <Lightbulb size={23} aria-hidden="true" />
                  <div><strong>다음에 AI 요약을 읽을 때</strong><p>요약에 나온 말이나 숫자를 처음 발표한 자료에서 찾아봐요. 다른 기사도 열어서 무엇이 같고 다른지 살펴봐요.</p></div>
                  <button className="button secondary" type="button" onClick={restart}><RotateCcw size={17} aria-hidden="true" /> 다시 해 보기</button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
